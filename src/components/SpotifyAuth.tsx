import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { SpotifyAuth as SpotifyAuthService } from '@/lib/spotify-auth'

interface SpotifyAuthProps {
	onAuthSuccess: () => void
}

export function SpotifyAuth({ onAuthSuccess }: SpotifyAuthProps) {
	const [isAuthenticated, setIsAuthenticated] = useState(false)
	const [isLoading, setIsLoading] = useState(false)
	const spotifyAuth = SpotifyAuthService.getInstance()

	useEffect(() => {
		// Check if already authenticated
		const isAuth = spotifyAuth.isAuthenticated()
		setIsAuthenticated(isAuth)

		// If already authenticated, notify parent component
		if (isAuth) {
			onAuthSuccess()
		}

		// Handle callback if we have code and state parameters
		const urlParams = new URLSearchParams(window.location.search)
		const code = urlParams.get('code')
		const state = urlParams.get('state')

		if (code && state) {
			handleCallback(code, state)
		}
	}, [])

	const handleCallback = async (code: string, state: string) => {
		setIsLoading(true)
		try {
			const success = await spotifyAuth.handleCallback(code, state)
			if (success) {
				setIsAuthenticated(true)
				onAuthSuccess()
				// Clean up URL
				window.history.replaceState({}, document.title, '/')
			} else {
				console.error('Authentication failed')
			}
		} catch (error) {
			console.error('Error during authentication:', error)
		} finally {
			setIsLoading(false)
		}
	}

	const handleLogin = async () => {
		try {
			const authUrl = await spotifyAuth.getAuthUrl()
			window.location.href = authUrl
		} catch (error) {
			console.error('Error generating auth URL:', error)
		}
	}

	const handleLogout = () => {
		spotifyAuth.logout()
		setIsAuthenticated(false)
	}

	if (isAuthenticated) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className='text-lg text-green-600'>
						🎧 Spotify Connected
					</CardTitle>
					<CardDescription>
						Your Spotify account is connected and ready to use.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Button onClick={handleLogout} variant='outline' className='w-full'>
						Disconnect Spotify
					</Button>
				</CardContent>
			</Card>
		)
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className='text-lg'>🎧 Connect Spotify</CardTitle>
				<CardDescription>
					Connect your Spotify Premium account to start playing music with AI DJ
					commentary.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Button
					onClick={handleLogin}
					disabled={isLoading}
					className='w-full bg-green-600 hover:bg-green-700'
				>
					{isLoading ? 'Connecting...' : 'Connect Spotify'}
				</Button>
				<p className='text-xs text-muted-foreground mt-2 text-center'>
					Requires Spotify Premium for playback features
				</p>
			</CardContent>
		</Card>
	)
}
