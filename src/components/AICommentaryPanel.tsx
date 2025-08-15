import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import type {
	DJPersona,
	AICommentary,
	CommentaryTrigger,
	CommentaryContext,
} from '@/types/dj'
import type { SpotifyTrack } from '@/types/spotify'
import type { TTSProvider, TTSVoice } from '@/lib/tts-service'
import { AICommentaryService } from '@/lib/ai-service'
import { TTSService } from '@/lib/tts-service'
import { SpotifyPlayer } from '@/lib/spotify-player'
import { Mic, MicOff, Volume2 } from 'lucide-react'

interface AICommentaryPanelProps {
	selectedPersona: DJPersona | null
	selectedProvider: TTSProvider | null
	selectedVoice: TTSVoice | null
	currentTrack: SpotifyTrack | null
	isPlaying: boolean
	position: number
	duration: number
}

export function AICommentaryPanel({
	selectedPersona,
	selectedProvider,
	selectedVoice,
	currentTrack,
	isPlaying,
	position,
	duration,
}: AICommentaryPanelProps) {
	const [isAutoCommentaryEnabled, setIsAutoCommentaryEnabled] = useState(false)
	const [recentCommentary, setRecentCommentary] = useState<AICommentary[]>([])
	const [isGenerating, setIsGenerating] = useState(false)
	const [lastTrackId, setLastTrackId] = useState<string | null>(null)
	const [commentaryTrigger, setCommentaryTrigger] =
		useState<CommentaryTrigger['type']>('intro')

	const aiService = AICommentaryService.getInstance()
	const ttsService = TTSService.getInstance()
	const spotifyPlayer = SpotifyPlayer.getInstance()

	// Volume ducking functionality with better restoration
	const [originalVolume, setOriginalVolume] = useState(0.5)
	const [duckingTimeout, setDuckingTimeout] = useState<NodeJS.Timeout | null>(
		null
	)

	const duckSpotifyVolume = async (duckingLevel: number = 0.15) => {
		try {
			if (spotifyPlayer.isReady()) {
				console.log(`Ducking volume to ${duckingLevel}`)
				await spotifyPlayer.setVolume(duckingLevel)
			}
		} catch (error) {
			console.error('Failed to duck Spotify volume:', error)
		}
	}

	const restoreSpotifyVolume = async (fadeMs: number = 2000) => {
		try {
			if (spotifyPlayer.isReady()) {
				console.log(`Fading volume back to ${originalVolume} over ${fadeMs}ms`)

				// Smooth fade from current low volume to original volume
				const steps = 20 // Number of fade steps
				const stepDelay = fadeMs / steps
				const currentVolume = 0.15 // Assume we're at ducked level
				const volumeStep = (originalVolume - currentVolume) / steps

				for (let i = 0; i <= steps; i++) {
					const targetVolume = currentVolume + volumeStep * i
					await spotifyPlayer.setVolume(targetVolume)
					if (i < steps) {
						await new Promise((resolve) => setTimeout(resolve, stepDelay))
					}
				}
			}
		} catch (error) {
			console.error('Failed to restore Spotify volume:', error)
		}
	}

	const scheduleVolumeRestore = (durationMs: number) => {
		// Clear any existing timeout
		if (duckingTimeout) {
			clearTimeout(duckingTimeout)
		}

		// Set new timeout
		const timeout = setTimeout(() => {
			console.log('Timer triggered - restoring volume')
			restoreSpotifyVolume()
		}, durationMs + 1000) // Add 1 second buffer

		setDuckingTimeout(timeout)

		// Emergency fallback - restore after 15 seconds no matter what
		setTimeout(() => {
			console.log('Emergency fallback - restoring volume')
			restoreSpotifyVolume()
		}, 15000)
	}

	// Track change detection for automatic commentary
	useEffect(() => {
		if (
			currentTrack &&
			currentTrack.id !== lastTrackId &&
			isAutoCommentaryEnabled
		) {
			setLastTrackId(currentTrack.id)
			generateAutoCommentary('intro')
		}
	}, [currentTrack?.id, isAutoCommentaryEnabled, lastTrackId])

	// Auto commentary for track endings
	const [outroTriggered, setOutroTriggered] = useState<string | null>(null)

	useEffect(() => {
		// Debug logging for outro detection
		if (
			isAutoCommentaryEnabled &&
			currentTrack &&
			duration > 0 &&
			position > 0
		) {
			const timeRemaining = Math.round((duration - position) / 1000)
			console.log(
				`Track: ${
					currentTrack.name
				}, Playing: ${isPlaying}, Time remaining: ${timeRemaining}s, Outro triggered: ${
					outroTriggered === currentTrack.id
				}`
			)
		}

		if (
			isAutoCommentaryEnabled &&
			currentTrack &&
			isPlaying &&
			duration > 0 &&
			position > 0 &&
			duration - position <= 20000 && // 20 seconds before end (wider window)
			duration - position > 5000 && // But not too close to end
			outroTriggered !== currentTrack.id // Only once per track
		) {
			console.log(
				`🎵 TRIGGERING OUTRO for ${currentTrack.name} - ${Math.round(
					(duration - position) / 1000
				)}s remaining`
			)
			setOutroTriggered(currentTrack.id)
			generateAutoCommentary('outro')
		}
	}, [
		position,
		duration,
		isPlaying,
		isAutoCommentaryEnabled,
		currentTrack,
		outroTriggered,
	])

	// Reset outro trigger when track changes
	useEffect(() => {
		if (currentTrack?.id !== lastTrackId) {
			setOutroTriggered(null)
		}
	}, [currentTrack?.id, lastTrackId])

	const generateAutoCommentary = async (
		triggerType: CommentaryTrigger['type']
	) => {
		if (!selectedPersona || !currentTrack || isGenerating) return

		// Avoid duplicate commentary for the same track and trigger
		const recentForTrack = recentCommentary.find(
			(c) => c.trigger.type === triggerType && Date.now() - c.timestamp < 30000 // Within last 30 seconds
		)
		if (recentForTrack) return

		await generateCommentary(triggerType)
	}

	const generateCommentary = async (
		triggerType: CommentaryTrigger['type'] = commentaryTrigger
	) => {
		if (!selectedPersona || !currentTrack) {
			alert('Please select a DJ persona and ensure music is playing')
			return
		}

		setIsGenerating(true)

		try {
			const context: CommentaryContext = {
				currentTrack: {
					name: currentTrack.name,
					artist: currentTrack.artists[0]?.name || 'Unknown Artist',
					album: currentTrack.album.name,
					genre: 'unknown', // Could be enhanced with genre detection
				},
				timeOfDay:
					new Date().getHours() < 12
						? 'morning'
						: new Date().getHours() < 18
						? 'afternoon'
						: 'evening',
				playlistContext: 'user playlist',
			}

			const trigger: CommentaryTrigger = {
				type: triggerType,
				timing: {},
			}

			const commentaryText = await aiService.generateCommentary(
				selectedPersona,
				context,
				trigger
			)

			const newCommentary: AICommentary = {
				id: Date.now().toString(),
				text: commentaryText,
				trigger,
				persona: selectedPersona.id,
				timestamp: Date.now(),
				status: 'ready',
			}

			// Generate TTS if voice is selected and provider is configured
			if (selectedProvider && selectedVoice) {
				try {
					// Skip TTS if it requires an API key but none is provided
					const hasApiKey =
						selectedProvider.id === 'web-speech' ||
						selectedProvider.apiKey ||
						(selectedProvider.id === 'elevenlabs' &&
							import.meta.env.VITE_ELEVENLABS_API_KEY)

					if (!hasApiKey) {
						console.log(
							'TTS provider requires API key, skipping TTS generation'
						)
						newCommentary.status = 'ready'
					} else {
						// Add API key from environment variables
						const providerWithKey = {
							...selectedProvider,
							apiKey:
								selectedProvider.id === 'elevenlabs'
									? import.meta.env.VITE_ELEVENLABS_API_KEY
									: selectedProvider.apiKey,
						}
						const result = await ttsService.generateSpeech({
							text: commentaryText,
							voice: selectedVoice,
							provider: providerWithKey,
						})

						newCommentary.audioUrl = result.audioUrl
						newCommentary.duration = result.duration
						newCommentary.status = 'ready'

						// Auto-play the commentary with volume ducking
						await duckSpotifyVolume(0.15) // Duck to 15% volume
						await ttsService.playAudio(result.audioUrl)

						// Schedule volume restoration with better timing
						scheduleVolumeRestore((result.duration || 3) * 1000)

						newCommentary.status = 'completed'
					}
				} catch (error) {
					console.error('TTS generation failed:', error)
					newCommentary.status = 'error'
				}
			} else {
				// No TTS provider selected, just show text
				newCommentary.status = 'ready'
			}

			setRecentCommentary((prev) => [newCommentary, ...prev.slice(0, 9)]) // Keep last 10
		} catch (error) {
			console.error('Failed to generate commentary:', error)
		} finally {
			setIsGenerating(false)
		}
	}

	const playCommentary = async (commentary: AICommentary) => {
		if (!commentary.audioUrl) return

		try {
			// Duck Spotify volume during manual playback too
			await duckSpotifyVolume(0.15)
			await ttsService.playAudio(commentary.audioUrl)

			// Schedule volume restoration with better timing
			scheduleVolumeRestore((commentary.duration || 3) * 1000)
		} catch (error) {
			console.error('Failed to play commentary:', error)
			// Restore volume even if playback fails
			restoreSpotifyVolume()
		}
	}

	const getTriggerIcon = (type: CommentaryTrigger['type']) => {
		switch (type) {
			case 'intro':
				return '🎵'
			case 'outro':
				return '👋'
			case 'between_songs':
				return '🔄'
			case 'periodic':
				return '⏰'
			case 'manual':
				return '🎤'
			default:
				return '💬'
		}
	}

	const getTriggerLabel = (type: CommentaryTrigger['type']) => {
		switch (type) {
			case 'intro':
				return 'Track Intro'
			case 'outro':
				return 'Track Outro'
			case 'between_songs':
				return 'Between Songs'
			case 'periodic':
				return 'Periodic'
			case 'manual':
				return 'Manual'
			default:
				return 'Commentary'
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className='text-lg flex items-center gap-2'>
					🎤 AI Commentary
					{isAutoCommentaryEnabled ? (
						<Mic className='h-4 w-4 text-green-600' />
					) : (
						<MicOff className='h-4 w-4 text-gray-400' />
					)}
				</CardTitle>
				<CardDescription>
					{selectedPersona
						? `${selectedPersona.name} is ready`
						: 'Select a DJ persona to start'}
				</CardDescription>
			</CardHeader>
			<CardContent className='space-y-4'>
				{/* Controls */}
				<div className='space-y-3'>
					<div className='flex items-center justify-between'>
						<label className='text-sm font-medium'>Auto Commentary</label>
						<Button
							variant={isAutoCommentaryEnabled ? 'default' : 'outline'}
							size='sm'
							onClick={() =>
								setIsAutoCommentaryEnabled(!isAutoCommentaryEnabled)
							}
							disabled={!selectedPersona}
						>
							{isAutoCommentaryEnabled ? 'Enabled' : 'Disabled'}
						</Button>
					</div>

					<div className='space-y-2'>
						<label className='text-sm font-medium'>Manual Commentary</label>
						<div className='flex gap-2'>
							<Select
								value={commentaryTrigger}
								onValueChange={(value: CommentaryTrigger['type']) =>
									setCommentaryTrigger(value)
								}
							>
								<SelectTrigger className='flex-1'>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value='intro'>Track Intro</SelectItem>
									<SelectItem value='outro'>Track Outro</SelectItem>
									<SelectItem value='periodic'>Current Song</SelectItem>
									<SelectItem value='manual'>General Comment</SelectItem>
								</SelectContent>
							</Select>
							<Button
								onClick={() => generateCommentary()}
								disabled={!selectedPersona || !currentTrack || isGenerating}
								size='sm'
							>
								{isGenerating ? 'Generating...' : 'Generate'}
							</Button>
						</div>
					</div>
				</div>

				{/* Current Track Info */}
				{currentTrack && (
					<div className='p-3 bg-muted rounded-lg'>
						<h4 className='font-medium text-sm'>Now Playing</h4>
						<p className='text-sm truncate'>{currentTrack.name}</p>
						<p className='text-xs text-muted-foreground truncate'>
							{currentTrack.artists[0]?.name} • {currentTrack.album.name}
						</p>
					</div>
				)}

				{/* Recent Commentary */}
				{recentCommentary.length > 0 && (
					<div className='space-y-2'>
						<h4 className='font-semibold text-sm'>Recent Commentary</h4>
						<div className='space-y-2 max-h-60 overflow-y-auto'>
							{recentCommentary.map((commentary) => (
								<div
									key={commentary.id}
									className='p-3 bg-muted rounded-lg text-sm'
								>
									<div className='flex items-center justify-between mb-2'>
										<div className='flex items-center gap-2'>
											<span>{getTriggerIcon(commentary.trigger.type)}</span>
											<span className='font-medium text-xs'>
												{getTriggerLabel(commentary.trigger.type)}
											</span>
											{commentary.status === 'error' && (
												<span className='text-red-500 text-xs'>Error</span>
											)}
										</div>
										<div className='flex items-center gap-2'>
											{commentary.audioUrl && (
												<Button
													variant='ghost'
													size='icon'
													onClick={() => playCommentary(commentary)}
													className='h-6 w-6'
												>
													<Volume2 className='h-3 w-3' />
												</Button>
											)}
											<span className='text-xs text-muted-foreground'>
												{new Date(commentary.timestamp).toLocaleTimeString()}
											</span>
										</div>
									</div>
									<p className='text-sm leading-relaxed'>{commentary.text}</p>
								</div>
							))}
						</div>
					</div>
				)}

				{/* Status */}
				<div className='text-center text-xs text-muted-foreground'>
					{isAutoCommentaryEnabled ? (
						<p>🤖 Auto commentary is active</p>
					) : (
						<p>Use manual controls to generate commentary</p>
					)}
				</div>
			</CardContent>
		</Card>
	)
}
