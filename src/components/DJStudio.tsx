import { useState, useEffect } from 'react'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SpotifyAuth } from './SpotifyAuth'
import { DJPersonaSelector } from './DJPersonaSelector'
import { TTSConfig } from './TTSConfig'
import { MusicPlayer } from './MusicPlayer'
import { AICommentaryPanel } from './AICommentaryPanel'
import type { DJPersona, AICommentary } from '@/types/dj'
import type { TTSProvider, TTSVoice } from '@/lib/tts-service'
import type { SpotifyTrack } from '@/types/spotify'
import { AICommentaryService } from '@/lib/ai-service'

export function DJStudio() {
	const [isSpotifyConnected, setIsSpotifyConnected] = useState(false)
	const [selectedPersona, setSelectedPersona] = useState<DJPersona | null>(null)
	const [selectedProvider, setSelectedProvider] = useState<TTSProvider | null>(
		null
	)
	const [selectedVoice, setSelectedVoice] = useState<TTSVoice | null>(null)
	const [customPersonas, setCustomPersonas] = useState<DJPersona[]>([])
	const [ollamaStatus, setOllamaStatus] = useState<{
		available: boolean
		hasQwen: boolean
		error?: string
	} | null>(null)
	const [recentCommentary, setRecentCommentary] = useState<AICommentary[]>([])
	const [currentTrack, setCurrentTrack] = useState<SpotifyTrack | null>(null)
	const [isPlaying, setIsPlaying] = useState(false)
	const [position, setPosition] = useState(0)
	const [duration, setDuration] = useState(0)

	const aiService = AICommentaryService.getInstance()

	useEffect(() => {
		checkOllamaStatus()
	}, [])

	const checkOllamaStatus = async () => {
		const status = await aiService.checkOllamaStatus()
		setOllamaStatus(status)
	}

	const handleCustomPersonaCreate = (persona: DJPersona) => {
		setCustomPersonas((prev) => [...prev, persona])
	}

	const handleTrackChange = (track: SpotifyTrack | null) => {
		setCurrentTrack(track)
	}

	const handlePlaybackChange = (playing: boolean, pos: number, dur: number) => {
		setIsPlaying(playing)
		setPosition(pos)
		setDuration(dur)
	}

	const handleTestCommentary = async () => {
		if (!selectedPersona) {
			alert('Please select a DJ persona first')
			return
		}

		try {
			const commentary = await aiService.generateCommentary(
				selectedPersona,
				{
					currentTrack: {
						name: 'Sample Track',
						artist: 'Sample Artist',
						album: 'Sample Album',
						genre: 'electronic',
					},
					timeOfDay: 'evening',
					playlistContext: 'chill vibes',
				},
				{ type: 'intro', timing: {} }
			)

			const newCommentary: AICommentary = {
				id: Date.now().toString(),
				text: commentary,
				trigger: { type: 'intro', timing: {} },
				persona: selectedPersona.id,
				timestamp: Date.now(),
				status: 'ready',
			}

			setRecentCommentary((prev) => [newCommentary, ...prev.slice(0, 4)])
		} catch (error) {
			console.error('Failed to generate commentary:', error)
			alert(
				'Failed to generate commentary. Make sure Ollama is running with qwen3:4b model.'
			)
		}
	}

	const isSetupComplete =
		isSpotifyConnected && selectedPersona && selectedProvider && selectedVoice

	return (
		<div className='min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-4'>
			<div className='max-w-6xl mx-auto space-y-6'>
				{/* Header */}
				<Card>
					<CardHeader className='text-center'>
						<CardTitle className='text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent'>
							🎵 AI DJ Studio
						</CardTitle>
						<CardDescription className='text-lg'>
							Your personalized AI DJ with Spotify integration and voice
							synthesis
						</CardDescription>
					</CardHeader>
				</Card>

				{/* Setup Status */}
				<Card>
					<CardHeader>
						<CardTitle className='text-lg'>Setup Status</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
							<div
								className={`flex items-center gap-2 ${
									isSpotifyConnected ? 'text-green-600' : 'text-gray-400'
								}`}
							>
								{isSpotifyConnected ? '✅' : '⏳'} Spotify
							</div>
							<div
								className={`flex items-center gap-2 ${
									selectedPersona ? 'text-green-600' : 'text-gray-400'
								}`}
							>
								{selectedPersona ? '✅' : '⏳'} DJ Persona
							</div>
							<div
								className={`flex items-center gap-2 ${
									selectedProvider && selectedVoice
										? 'text-green-600'
										: 'text-gray-400'
								}`}
							>
								{selectedProvider && selectedVoice ? '✅' : '⏳'} Voice Setup
							</div>
							<div
								className={`flex items-center gap-2 ${
									ollamaStatus?.available && ollamaStatus?.hasQwen
										? 'text-green-600'
										: 'text-yellow-600'
								}`}
							>
								{ollamaStatus?.available && ollamaStatus?.hasQwen ? '✅' : '⚠️'}{' '}
								AI Model
							</div>
						</div>

						{isSetupComplete && (
							<div className='mt-4 p-3 bg-green-100 text-green-800 rounded-lg'>
								🎉 Setup complete! Your AI DJ is ready to rock.
							</div>
						)}
					</CardContent>
				</Card>

				{/* Ollama Status */}
				{ollamaStatus && (
					<Card>
						<CardHeader>
							<CardTitle className='text-lg'>🤖 Local AI Status</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='space-y-2'>
								<div
									className={`flex items-center gap-2 ${
										ollamaStatus.available ? 'text-green-600' : 'text-red-600'
									}`}
								>
									{ollamaStatus.available ? '✅' : '❌'} Ollama Server
									{!ollamaStatus.available && (
										<span className='text-sm text-muted-foreground'>
											(Install Ollama and run: ollama serve)
										</span>
									)}
								</div>
								<div
									className={`flex items-center gap-2 ${
										ollamaStatus.hasQwen ? 'text-green-600' : 'text-yellow-600'
									}`}
								>
									{ollamaStatus.hasQwen ? '✅' : '⚠️'} Qwen Model
									{!ollamaStatus.hasQwen && (
										<span className='text-sm text-muted-foreground'>
											(Run: ollama pull qwen3:4b)
										</span>
									)}
								</div>
								{ollamaStatus.error && (
									<p className='text-sm text-red-600'>{ollamaStatus.error}</p>
								)}
							</div>
						</CardContent>
					</Card>
				)}

				{/* Configuration */}
				<div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
					<SpotifyAuth onAuthSuccess={() => setIsSpotifyConnected(true)} />

					<DJPersonaSelector
						selectedPersona={selectedPersona}
						onPersonaSelect={setSelectedPersona}
						customPersonas={customPersonas}
						onCustomPersonaCreate={handleCustomPersonaCreate}
					/>

					<TTSConfig
						selectedProvider={selectedProvider}
						selectedVoice={selectedVoice}
						onProviderSelect={setSelectedProvider}
						onVoiceSelect={setSelectedVoice}
					/>
				</div>

				{/* Music Player & AI Commentary */}
				{isSpotifyConnected && (
					<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
						<MusicPlayer
							onTrackChange={handleTrackChange}
							onPlaybackChange={handlePlaybackChange}
						/>

						<AICommentaryPanel
							selectedPersona={selectedPersona}
							selectedProvider={selectedProvider}
							selectedVoice={selectedVoice}
							currentTrack={currentTrack}
							isPlaying={isPlaying}
							position={position}
							duration={duration}
						/>
					</div>
				)}

				{/* Test Area */}
				{selectedPersona && (
					<Card>
						<CardHeader>
							<CardTitle className='text-lg'>
								🎤 Test Commentary Generation
							</CardTitle>
							<CardDescription>
								Test your AI DJ persona with sample track data
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-4'>
							<Button onClick={handleTestCommentary} className='w-full'>
								Generate Sample Commentary
							</Button>

							{recentCommentary.length > 0 && (
								<div className='space-y-2'>
									<h4 className='font-semibold'>Recent Commentary:</h4>
									{recentCommentary.map((commentary) => (
										<div
											key={commentary.id}
											className='p-3 bg-muted rounded-lg'
										>
											<div className='flex items-center justify-between mb-2'>
												<span className='text-sm font-medium'>
													{selectedPersona?.name}
												</span>
												<span className='text-xs text-muted-foreground'>
													{new Date(commentary.timestamp).toLocaleTimeString()}
												</span>
											</div>
											<p className='text-sm'>{commentary.text}</p>
										</div>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				)}

				{/* Instructions */}
				<Card>
					<CardHeader>
						<CardTitle className='text-lg'>📋 Setup Instructions</CardTitle>
					</CardHeader>
					<CardContent className='space-y-4'>
						<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
							<div>
								<h4 className='font-semibold mb-2'>1. Spotify Setup</h4>
								<ul className='text-sm space-y-1 text-muted-foreground'>
									<li>• Create a Spotify Developer account</li>
									<li>• Create a new app and get Client ID</li>
									<li>• Add http://localhost:5173 as redirect URI</li>
									<li>• Set VITE_SPOTIFY_CLIENT_ID in .env</li>
								</ul>
							</div>
							<div>
								<h4 className='font-semibold mb-2'>2. Local AI Setup</h4>
								<ul className='text-sm space-y-1 text-muted-foreground'>
									<li>• Install Ollama from ollama.ai</li>
									<li>• Run: ollama serve</li>
									<li>• Install model: ollama pull qwen3:4b</li>
									<li>• Ensure it's running on localhost:11434</li>
								</ul>
							</div>
						</div>
						<div>
							<h4 className='font-semibold mb-2'>
								3. Voice Synthesis (Optional)
							</h4>
							<p className='text-sm text-muted-foreground'>
								Start with the free Web Speech API, then upgrade to premium
								services like ElevenLabs for studio-quality voices. Add API keys
								in the Voice Synthesis section.
							</p>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}
