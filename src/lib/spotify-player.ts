import type { SpotifyTrack } from '@/types/spotify'
import { SpotifyAuth } from './spotify-auth'

declare global {
	interface Window {
		onSpotifyWebPlaybackSDKReady: () => void
		Spotify: {
			Player: new (options: SpotifyPlayerOptions) => SpotifyWebPlayer
		}
	}
}

interface SpotifyPlayerOptions {
	name: string
	getOAuthToken: (cb: (token: string) => void) => void
	volume?: number
}

interface SpotifyWebPlayer {
	addListener: (event: string, callback: (data: any) => void) => void
	removeListener: (event: string, callback?: (data: any) => void) => void
	connect: () => Promise<boolean>
	disconnect: () => void
	getCurrentState: () => Promise<SpotifyWebPlaybackState | null>
	setName: (name: string) => Promise<void>
	getVolume: () => Promise<number>
	setVolume: (volume: number) => Promise<void>
	pause: () => Promise<void>
	resume: () => Promise<void>
	togglePlay: () => Promise<void>
	seek: (position_ms: number) => Promise<void>
	previousTrack: () => Promise<void>
	nextTrack: () => Promise<void>
}

interface SpotifyWebPlaybackState {
	context: {
		uri: string
		metadata: any
	}
	disallows: {
		pausing: boolean
		skipping_next: boolean
		skipping_prev: boolean
	}
	paused: boolean
	position: number
	repeat_mode: number
	shuffle: boolean
	track_window: {
		current_track: SpotifyWebPlaybackTrack
		previous_tracks: SpotifyWebPlaybackTrack[]
		next_tracks: SpotifyWebPlaybackTrack[]
	}
}

interface SpotifyWebPlaybackTrack {
	id: string
	uri: string
	name: string
	artists: Array<{ name: string; uri: string }>
	album: {
		name: string
		uri: string
		images: Array<{ url: string; height: number; width: number }>
	}
	duration_ms: number
}

export class SpotifyPlayer {
	private static instance: SpotifyPlayer
	private player: SpotifyWebPlayer | null = null
	private deviceId: string | null = null
	private isSDKReady = false
	private isPlayerReady = false
	private spotifyAuth = SpotifyAuth.getInstance()
	private listeners: { [key: string]: Array<(data: any) => void> } = {}

	static getInstance(): SpotifyPlayer {
		if (!SpotifyPlayer.instance) {
			SpotifyPlayer.instance = new SpotifyPlayer()
		}
		return SpotifyPlayer.instance
	}

	/**
	 * Initialize the Spotify Web Playback SDK
	 */
	async initializePlayer(): Promise<boolean> {
		if (!this.spotifyAuth.isAuthenticated()) {
			console.error('User not authenticated with Spotify')
			return false
		}

		// Load the SDK if not already loaded
		if (!this.isSDKReady) {
			await this.loadSDK()
		}

		if (!this.player) {
			await this.createPlayer()
		}

		return this.isPlayerReady
	}

	/**
	 * Load the Spotify Web Playback SDK
	 */
	private loadSDK(): Promise<void> {
		return new Promise((resolve, reject) => {
			if (window.Spotify) {
				this.isSDKReady = true
				resolve()
				return
			}

			// Set up the callback for when SDK is ready
			window.onSpotifyWebPlaybackSDKReady = () => {
				this.isSDKReady = true
				resolve()
			}

			// Load the SDK script
			const script = document.createElement('script')
			script.src = 'https://sdk.scdn.co/spotify-player.js'
			script.async = true
			script.onerror = () => reject(new Error('Failed to load Spotify SDK'))
			document.body.appendChild(script)

			// Timeout after 10 seconds
			setTimeout(() => {
				if (!this.isSDKReady) {
					reject(new Error('Spotify SDK load timeout'))
				}
			}, 10000)
		})
	}

	/**
	 * Create the Spotify player instance
	 */
	private async createPlayer(): Promise<void> {
		if (!window.Spotify) {
			throw new Error('Spotify SDK not loaded')
		}

		this.player = new window.Spotify.Player({
			name: 'AI DJ Studio',
			getOAuthToken: async (cb) => {
				const token = await this.spotifyAuth.getAccessToken()
				if (token) {
					cb(token)
				}
			},
			volume: 0.5,
		})

		// Set up event listeners
		this.setupPlayerListeners()

		// Connect to the player
		const success = await this.player.connect()
		if (!success) {
			throw new Error('Failed to connect to Spotify player')
		}
	}

	/**
	 * Set up player event listeners
	 */
	private setupPlayerListeners(): void {
		if (!this.player) return

		// Ready
		this.player.addListener('ready', ({ device_id }) => {
			console.log('Ready with Device ID', device_id)
			this.deviceId = device_id
			this.isPlayerReady = true
			this.emit('ready', { device_id })
		})

		// Not Ready
		this.player.addListener('not_ready', ({ device_id }) => {
			console.log('Device ID has gone offline', device_id)
			this.isPlayerReady = false
			this.emit('not_ready', { device_id })
		})

		// Player state changed
		this.player.addListener('player_state_changed', (state) => {
			if (!state) return

			console.log('Player state changed', state)
			this.emit('player_state_changed', state)

			// Track changed
			const currentTrack = state.track_window.current_track
			if (currentTrack) {
				this.emit('track_changed', this.convertToSpotifyTrack(currentTrack))
			}

			// Playback status
			this.emit('playback_changed', {
				is_playing: !state.paused,
				position: state.position,
				duration: currentTrack?.duration_ms || 0,
			})
		})

		// Initialization error
		this.player.addListener('initialization_error', ({ message }) => {
			console.error('Failed to initialize', message)
			this.emit('error', { type: 'initialization_error', message })
		})

		// Authentication error
		this.player.addListener('authentication_error', ({ message }) => {
			console.error('Authentication failed', message)
			this.emit('error', { type: 'authentication_error', message })
		})

		// Account error
		this.player.addListener('account_error', ({ message }) => {
			console.error('Account error', message)
			this.emit('error', { type: 'account_error', message })
		})

		// Playback error
		this.player.addListener('playback_error', ({ message }) => {
			console.error('Playback failed', message)
			this.emit('error', { type: 'playback_error', message })
		})
	}

	/**
	 * Convert Spotify Web Playback track to our track format
	 */
	private convertToSpotifyTrack(track: SpotifyWebPlaybackTrack): SpotifyTrack {
		return {
			id: track.id,
			name: track.name,
			artists: track.artists.map((artist) => ({
				id: artist.uri.split(':')[2],
				name: artist.name,
			})),
			album: {
				id: track.album.uri.split(':')[2],
				name: track.album.name,
				images: track.album.images,
			},
			duration_ms: track.duration_ms,
			preview_url: null, // Not available in Web Playback SDK
			external_urls: {
				spotify: `https://open.spotify.com/track/${track.id}`,
			},
		}
	}

	/**
	 * Add event listener
	 */
	on(event: string, callback: (data: any) => void): void {
		if (!this.listeners[event]) {
			this.listeners[event] = []
		}
		this.listeners[event].push(callback)
	}

	/**
	 * Remove event listener
	 */
	off(event: string, callback?: (data: any) => void): void {
		if (!this.listeners[event]) return

		if (callback) {
			this.listeners[event] = this.listeners[event].filter(
				(cb) => cb !== callback
			)
		} else {
			this.listeners[event] = []
		}
	}

	/**
	 * Emit event to listeners
	 */
	private emit(event: string, data: any): void {
		if (this.listeners[event]) {
			this.listeners[event].forEach((callback) => callback(data))
		}
	}

	/**
	 * Play/pause toggle
	 */
	async togglePlay(): Promise<void> {
		if (!this.player || !this.isPlayerReady) {
			throw new Error('Player not ready')
		}
		await this.player.togglePlay()
	}

	/**
	 * Play
	 */
	async play(): Promise<void> {
		if (!this.player || !this.isPlayerReady) {
			throw new Error('Player not ready')
		}
		await this.player.resume()
	}

	/**
	 * Pause
	 */
	async pause(): Promise<void> {
		if (!this.player || !this.isPlayerReady) {
			throw new Error('Player not ready')
		}
		await this.player.pause()
	}

	/**
	 * Next track
	 */
	async nextTrack(): Promise<void> {
		if (!this.player || !this.isPlayerReady) {
			throw new Error('Player not ready')
		}
		await this.player.nextTrack()
	}

	/**
	 * Previous track
	 */
	async previousTrack(): Promise<void> {
		if (!this.player || !this.isPlayerReady) {
			throw new Error('Player not ready')
		}
		await this.player.previousTrack()
	}

	/**
	 * Seek to position
	 */
	async seek(position_ms: number): Promise<void> {
		if (!this.player || !this.isPlayerReady) {
			throw new Error('Player not ready')
		}
		await this.player.seek(position_ms)
	}

	/**
	 * Set volume (0.0 to 1.0)
	 */
	async setVolume(volume: number): Promise<void> {
		if (!this.player || !this.isPlayerReady) {
			throw new Error('Player not ready')
		}
		await this.player.setVolume(volume)
	}

	/**
	 * Get current playback state
	 */
	async getCurrentState(): Promise<SpotifyWebPlaybackState | null> {
		if (!this.player || !this.isPlayerReady) {
			return null
		}
		return await this.player.getCurrentState()
	}

	/**
	 * Get device ID
	 */
	getDeviceId(): string | null {
		return this.deviceId
	}

	/**
	 * Check if player is ready
	 */
	isReady(): boolean {
		return this.isPlayerReady
	}

	/**
	 * Transfer playback to this device
	 */
	async transferPlayback(): Promise<void> {
		if (!this.deviceId) {
			throw new Error('Device not ready')
		}

		const token = await this.spotifyAuth.getAccessToken()
		if (!token) {
			throw new Error('No access token')
		}

		const response = await fetch('https://api.spotify.com/v1/me/player', {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				device_ids: [this.deviceId],
				play: false,
			}),
		})

		if (!response.ok) {
			throw new Error('Failed to transfer playback')
		}
	}

	/**
	 * Disconnect player
	 */
	disconnect(): void {
		if (this.player) {
			this.player.disconnect()
			this.player = null
			this.isPlayerReady = false
			this.deviceId = null
		}
	}
}
