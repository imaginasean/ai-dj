import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { SpotifyPlayer } from '@/lib/spotify-player'
import type { SpotifyTrack } from '@/types/spotify'
import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react'

interface MusicPlayerProps {
	onTrackChange?: (track: SpotifyTrack | null) => void
	onPlaybackChange?: (
		isPlaying: boolean,
		position: number,
		duration: number
	) => void
}

export function MusicPlayer({
	onTrackChange,
	onPlaybackChange,
}: MusicPlayerProps) {
	const [isPlayerReady, setIsPlayerReady] = useState(false)
	const [isPlaying, setIsPlaying] = useState(false)
	const [currentTrack, setCurrentTrack] = useState<SpotifyTrack | null>(null)
	const [position, setPosition] = useState(0)
	const [duration, setDuration] = useState(0)
	const [volume, setVolume] = useState(50)
	const [isInitializing, setIsInitializing] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const player = SpotifyPlayer.getInstance()

	useEffect(() => {
		initializePlayer()

		// Set up polling for position updates
		const positionInterval = setInterval(async () => {
			if (player.isReady() && isPlaying) {
				try {
					const state = await player.getCurrentState()
					if (state && state.track_window.current_track) {
						const track = state.track_window.current_track
						setPosition(state.position)
						setDuration(track.duration_ms)
						onPlaybackChange?.(!state.paused, state.position, track.duration_ms)
					}
				} catch (error) {
					console.error('Error getting playback state:', error)
				}
			}
		}, 1000) // Update every second

		return () => {
			clearInterval(positionInterval)
			player.off('ready')
			player.off('track_changed')
			player.off('playback_changed')
			player.off('error')
		}
	}, [isPlaying])

	const initializePlayer = async () => {
		setIsInitializing(true)
		setError(null)

		try {
			// Set up event listeners
			player.on('ready', ({ device_id }) => {
				console.log('Player ready with device ID:', device_id)
				setIsPlayerReady(true)
				setIsInitializing(false)
				// Transfer playback to this device
				player.transferPlayback().catch(console.error)
			})

			player.on('track_changed', (track: SpotifyTrack) => {
				console.log('Track changed:', track)
				setCurrentTrack(track)
				onTrackChange?.(track)
			})

			player.on('playback_changed', ({ is_playing, position, duration }) => {
				setIsPlaying(is_playing)
				setPosition(position)
				setDuration(duration)
				onPlaybackChange?.(is_playing, position, duration)
			})

			player.on('error', ({ type, message }) => {
				console.error('Player error:', type, message)
				setError(`${type}: ${message}`)
				setIsInitializing(false)
			})

			// Initialize the player
			const success = await player.initializePlayer()
			if (!success) {
				setError('Failed to initialize player')
				setIsInitializing(false)
			}
		} catch (error) {
			console.error('Error initializing player:', error)
			setError(error instanceof Error ? error.message : 'Unknown error')
			setIsInitializing(false)
		}
	}

	const handlePlayPause = async () => {
		try {
			await player.togglePlay()
		} catch (error) {
			console.error('Error toggling play:', error)
		}
	}

	const handlePrevious = async () => {
		try {
			await player.previousTrack()
		} catch (error) {
			console.error('Error going to previous track:', error)
		}
	}

	const handleNext = async () => {
		try {
			await player.nextTrack()
		} catch (error) {
			console.error('Error going to next track:', error)
		}
	}

	const handleVolumeChange = async (newVolume: number) => {
		try {
			setVolume(newVolume)
			await player.setVolume(newVolume / 100)
		} catch (error) {
			console.error('Error setting volume:', error)
		}
	}

	const formatTime = (ms: number): string => {
		const seconds = Math.floor(ms / 1000)
		const minutes = Math.floor(seconds / 60)
		const remainingSeconds = seconds % 60
		return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
	}

	if (isInitializing) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className='text-lg'>🎵 Music Player</CardTitle>
					<CardDescription>Initializing Spotify player...</CardDescription>
				</CardHeader>
				<CardContent>
					<div className='flex items-center justify-center p-8'>
						<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600'></div>
						<span className='ml-3'>Connecting to Spotify...</span>
					</div>
				</CardContent>
			</Card>
		)
	}

	if (error) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className='text-lg text-red-600'>
						🎵 Music Player
					</CardTitle>
					<CardDescription>Player initialization failed</CardDescription>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						<p className='text-sm text-red-600'>{error}</p>
						<Button
							onClick={initializePlayer}
							variant='outline'
							className='w-full'
						>
							Retry
						</Button>
						<div className='text-xs text-muted-foreground'>
							<p>Make sure you have Spotify Premium and try:</p>
							<ul className='list-disc list-inside mt-2 space-y-1'>
								<li>Playing music in Spotify app first</li>
								<li>Refreshing this page</li>
								<li>Checking browser console for errors</li>
							</ul>
						</div>
					</div>
				</CardContent>
			</Card>
		)
	}

	if (!isPlayerReady) {
		return (
			<Card>
				<CardHeader>
					<CardTitle className='text-lg'>🎵 Music Player</CardTitle>
					<CardDescription>Player not ready</CardDescription>
				</CardHeader>
				<CardContent>
					<div className='text-center p-4'>
						<p className='text-sm text-muted-foreground mb-4'>
							Player is not ready. This might happen if:
						</p>
						<ul className='text-xs text-muted-foreground text-left space-y-1 mb-4'>
							<li>• You don't have Spotify Premium</li>
							<li>• Another device is controlling Spotify</li>
							<li>• Network connectivity issues</li>
						</ul>
						<Button onClick={initializePlayer} variant='outline'>
							Retry Connection
						</Button>
					</div>
				</CardContent>
			</Card>
		)
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className='text-lg'>🎵 Music Player</CardTitle>
				<CardDescription>
					{currentTrack ? 'Now playing' : 'Ready to play'}
				</CardDescription>
			</CardHeader>
			<CardContent className='space-y-4'>
				{/* Track Info */}
				{currentTrack ? (
					<div className='flex items-center space-x-4'>
						{currentTrack.album.images[0] && (
							<img
								src={currentTrack.album.images[0].url}
								alt={currentTrack.album.name}
								className='w-16 h-16 rounded-lg object-cover'
							/>
						)}
						<div className='flex-1 min-w-0'>
							<h3 className='font-semibold truncate'>{currentTrack.name}</h3>
							<p className='text-sm text-muted-foreground truncate'>
								{currentTrack.artists.map((artist) => artist.name).join(', ')}
							</p>
							<p className='text-xs text-muted-foreground truncate'>
								{currentTrack.album.name}
							</p>
						</div>
					</div>
				) : (
					<div className='text-center p-4 text-muted-foreground'>
						<p className='text-sm'>No track playing</p>
						<p className='text-xs mt-1'>
							Start playing music in Spotify to see controls here
						</p>
					</div>
				)}

				{/* Progress Bar */}
				{currentTrack && (
					<div className='space-y-2'>
						<div className='flex items-center space-x-2 text-xs text-muted-foreground'>
							<span>{formatTime(position)}</span>
							<div className='flex-1 bg-gray-200 rounded-full h-1'>
								<div
									className='bg-purple-600 h-1 rounded-full transition-all duration-1000'
									style={{
										width:
											duration > 0 ? `${(position / duration) * 100}%` : '0%',
									}}
								></div>
							</div>
							<span>{formatTime(duration)}</span>
						</div>
					</div>
				)}

				{/* Controls */}
				<div className='flex items-center justify-center space-x-4'>
					<Button
						variant='ghost'
						size='icon'
						onClick={handlePrevious}
						disabled={!currentTrack}
					>
						<SkipBack className='h-4 w-4' />
					</Button>

					<Button
						variant='default'
						size='icon'
						onClick={handlePlayPause}
						disabled={!currentTrack}
						className='h-12 w-12'
					>
						{isPlaying ? (
							<Pause className='h-6 w-6' />
						) : (
							<Play className='h-6 w-6' />
						)}
					</Button>

					<Button
						variant='ghost'
						size='icon'
						onClick={handleNext}
						disabled={!currentTrack}
					>
						<SkipForward className='h-4 w-4' />
					</Button>
				</div>

				{/* Volume Control */}
				<div className='flex items-center space-x-3'>
					<Volume2 className='h-4 w-4 text-muted-foreground' />
					<input
						type='range'
						min='0'
						max='100'
						value={volume}
						onChange={(e) => handleVolumeChange(parseInt(e.target.value))}
						className='flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer'
					/>
					<span className='text-xs text-muted-foreground w-8'>{volume}%</span>
				</div>

				{/* Status */}
				<div className='text-center'>
					<p className='text-xs text-muted-foreground'>
						Device: AI DJ Studio • Status:{' '}
						{isPlayerReady ? (
							<span className='text-green-600'>Connected</span>
						) : (
							<span className='text-red-600'>Disconnected</span>
						)}
					</p>
				</div>
			</CardContent>
		</Card>
	)
}
