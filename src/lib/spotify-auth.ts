import type { SpotifyAuthConfig } from '@/types/spotify'

// Spotify OAuth configuration
export const SPOTIFY_CONFIG: SpotifyAuthConfig = {
	clientId: import.meta.env.VITE_SPOTIFY_CLIENT_ID || '',
	redirectUri: `${window.location.origin}`,
	scopes: [
		'streaming',
		'user-read-email',
		'user-read-private',
		'user-read-playback-state',
		'user-modify-playback-state',
		'user-read-currently-playing',
		'playlist-read-private',
		'playlist-read-collaborative',
		'user-library-read',
	],
}

export class SpotifyAuth {
	private static instance: SpotifyAuth
	private accessToken: string | null = null
	private refreshToken: string | null = null
	private tokenExpiry: number | null = null

	constructor() {
		// Load tokens from localStorage on initialization
		this.loadTokensFromStorage()
	}

	static getInstance(): SpotifyAuth {
		if (!SpotifyAuth.instance) {
			SpotifyAuth.instance = new SpotifyAuth()
		}
		return SpotifyAuth.instance
	}

	/**
	 * Generate the Spotify authorization URL using PKCE
	 */
	async getAuthUrl(): Promise<string> {
		const state = this.generateRandomString(16)
		const codeVerifier = this.generateRandomString(128)
		const codeChallenge = await this.generateCodeChallenge(codeVerifier)

		localStorage.setItem('spotify_auth_state', state)
		localStorage.setItem('spotify_code_verifier', codeVerifier)

		const params = new URLSearchParams({
			response_type: 'code',
			client_id: SPOTIFY_CONFIG.clientId,
			scope: SPOTIFY_CONFIG.scopes.join(' '),
			redirect_uri: SPOTIFY_CONFIG.redirectUri,
			state: state,
			code_challenge_method: 'S256',
			code_challenge: codeChallenge,
		})

		return `https://accounts.spotify.com/authorize?${params.toString()}`
	}

	/**
	 * Handle the callback from Spotify authorization with PKCE
	 */
	async handleCallback(code: string, state: string): Promise<boolean> {
		const storedState = localStorage.getItem('spotify_auth_state')
		const codeVerifier = localStorage.getItem('spotify_code_verifier')

		if (state !== storedState) {
			console.error('State mismatch')
			return false
		}

		if (!codeVerifier) {
			console.error('Code verifier not found')
			return false
		}

		try {
			const response = await this.exchangeCodeForTokenPKCE(code, codeVerifier)
			if (response) {
				this.setTokens(
					response.access_token,
					response.refresh_token || '',
					response.expires_in
				)
				// Clean up stored values
				localStorage.removeItem('spotify_auth_state')
				localStorage.removeItem('spotify_code_verifier')
				return true
			}
		} catch (error) {
			console.error('Error exchanging code for token:', error)
		}

		return false
	}

	/**
	 * Set tokens and save to localStorage
	 */
	private setTokens(
		accessToken: string,
		refreshToken: string,
		expiresIn: number
	) {
		this.accessToken = accessToken
		this.refreshToken = refreshToken
		this.tokenExpiry = Date.now() + expiresIn * 1000

		localStorage.setItem('spotify_access_token', accessToken)
		if (refreshToken) {
			localStorage.setItem('spotify_refresh_token', refreshToken)
		}
		localStorage.setItem('spotify_token_expiry', this.tokenExpiry.toString())
	}

	/**
	 * Load tokens from localStorage
	 */
	private loadTokensFromStorage() {
		this.accessToken = localStorage.getItem('spotify_access_token')
		this.refreshToken = localStorage.getItem('spotify_refresh_token')
		const expiry = localStorage.getItem('spotify_token_expiry')
		this.tokenExpiry = expiry ? parseInt(expiry) : null
	}

	/**
	 * Get current access token, refreshing if necessary
	 */
	async getAccessToken(): Promise<string | null> {
		if (!this.accessToken) {
			return null
		}

		// Check if token is expired
		if (this.tokenExpiry && Date.now() >= this.tokenExpiry) {
			if (this.refreshToken) {
				await this.refreshAccessToken()
			} else {
				// Implicit Grant tokens can't be refreshed, user needs to re-authenticate
				console.warn(
					'Access token expired and no refresh token available. User needs to re-authenticate.'
				)
				this.logout()
				return null
			}
		}

		return this.accessToken
	}

	/**
	 * Refresh the access token
	 */
	private async refreshAccessToken(): Promise<void> {
		if (!this.refreshToken) {
			throw new Error('No refresh token available')
		}

		try {
			const response = await fetch('https://accounts.spotify.com/api/token', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/x-www-form-urlencoded',
				},
				body: new URLSearchParams({
					grant_type: 'refresh_token',
					refresh_token: this.refreshToken,
					client_id: SPOTIFY_CONFIG.clientId,
				}),
			})

			if (!response.ok) {
				throw new Error('Failed to refresh token')
			}

			const data = await response.json()
			this.setTokens(
				data.access_token,
				data.refresh_token || this.refreshToken,
				data.expires_in
			)
		} catch (error) {
			console.error('Error refreshing token:', error)
			this.logout()
			throw error
		}
	}

	/**
	 * Check if user is authenticated
	 */
	isAuthenticated(): boolean {
		return (
			this.accessToken !== null &&
			this.tokenExpiry !== null &&
			Date.now() < this.tokenExpiry
		)
	}

	/**
	 * Logout and clear tokens
	 */
	logout() {
		this.accessToken = null
		this.refreshToken = null
		this.tokenExpiry = null

		localStorage.removeItem('spotify_access_token')
		localStorage.removeItem('spotify_refresh_token')
		localStorage.removeItem('spotify_token_expiry')
		localStorage.removeItem('spotify_auth_state')
	}

	/**
	 * Exchange authorization code for access token using PKCE
	 */
	private async exchangeCodeForTokenPKCE(code: string, codeVerifier: string) {
		const response = await fetch('https://accounts.spotify.com/api/token', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded',
			},
			body: new URLSearchParams({
				grant_type: 'authorization_code',
				code: code,
				redirect_uri: SPOTIFY_CONFIG.redirectUri,
				client_id: SPOTIFY_CONFIG.clientId,
				code_verifier: codeVerifier,
			}),
		})

		if (!response.ok) {
			const errorText = await response.text()
			throw new Error(
				`Failed to exchange code for token: ${response.status} - ${errorText}`
			)
		}

		return response.json()
	}

	/**
	 * Generate code challenge for PKCE
	 */
	private async generateCodeChallenge(codeVerifier: string): Promise<string> {
		const encoder = new TextEncoder()
		const data = encoder.encode(codeVerifier)
		const digest = await crypto.subtle.digest('SHA-256', data)

		const bytes = new Uint8Array(digest)
		return btoa(String.fromCharCode(...bytes))
			.replace(/\+/g, '-')
			.replace(/\//g, '_')
			.replace(/=+$/, '')
	}

	/**
	 * Generate a random string for state parameter
	 */
	private generateRandomString(length: number): string {
		const possible =
			'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
		const values = crypto.getRandomValues(new Uint8Array(length))
		return values.reduce((acc, x) => acc + possible[x % possible.length], '')
	}
}
