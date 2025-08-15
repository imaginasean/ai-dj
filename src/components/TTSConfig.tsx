import { useState } from 'react'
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
import { Input } from '@/components/ui/input'
import { TTS_PROVIDERS, TTSService } from '@/lib/tts-service'
import type { TTSProvider, TTSVoice } from '@/lib/tts-service'

interface TTSConfigProps {
	selectedProvider: TTSProvider | null
	selectedVoice: TTSVoice | null
	onProviderSelect: (provider: TTSProvider) => void
	onVoiceSelect: (voice: TTSVoice) => void
}

export function TTSConfig({
	selectedProvider,
	selectedVoice,
	onProviderSelect,
	onVoiceSelect,
}: TTSConfigProps) {
	const [apiKey, setApiKey] = useState('')
	const [testText, setTestText] = useState(
		'Hello! This is a test of the AI DJ voice.'
	)
	const [isTestingVoice, setIsTestingVoice] = useState(false)
	const ttsService = TTSService.getInstance()

	const handleProviderSelect = (providerId: string) => {
		const provider = TTS_PROVIDERS.find((p) => p.id === providerId)
		if (provider) {
			// Set provider with API key if available
			if (apiKey) {
				ttsService.setProvider(providerId, apiKey)
			}
			onProviderSelect(provider)
		}
	}

	const handleVoiceSelect = (voiceId: string) => {
		if (selectedProvider) {
			const voice = selectedProvider.voices.find((v) => v.id === voiceId)
			if (voice) {
				onVoiceSelect(voice)
			}
		}
	}

	const handleTestVoice = async () => {
		if (!selectedProvider || !selectedVoice) return

		// Check for API key requirement
		if (selectedProvider.id !== 'web-speech-api' && !apiKey) {
			alert(
				`API key required for ${selectedProvider.name}. Please enter your API key first.`
			)
			return
		}

		setIsTestingVoice(true)
		try {
			// Create provider with API key
			const providerWithKey = { ...selectedProvider, apiKey }

			const result = await ttsService.generateSpeech({
				text: testText,
				voice: selectedVoice,
				provider: providerWithKey,
			})

			await ttsService.playAudio(result.audioUrl)
		} catch (error) {
			console.error('Voice test failed:', error)
			const errorMessage =
				error instanceof Error ? error.message : 'Unknown error'
			alert(`Voice test failed: ${errorMessage}`)
		} finally {
			setIsTestingVoice(false)
		}
	}

	const getQualityColor = (quality: string) => {
		switch (quality) {
			case 'studio':
				return 'text-purple-600 bg-purple-100'
			case 'premium':
				return 'text-blue-600 bg-blue-100'
			case 'good':
				return 'text-green-600 bg-green-100'
			case 'basic':
				return 'text-gray-600 bg-gray-100'
			default:
				return 'text-gray-600 bg-gray-100'
		}
	}

	const getEstimatedCost = () => {
		if (!selectedProvider) return null
		const cost = ttsService.getEstimatedCost(testText, selectedProvider)
		return cost > 0 ? `~$${cost.toFixed(4)} per test` : 'Free'
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className='text-lg'>🎙️ Voice Synthesis</CardTitle>
				<CardDescription>
					Choose your AI DJ voice and configure TTS settings
				</CardDescription>
			</CardHeader>
			<CardContent className='space-y-4'>
				<div>
					<label className='text-sm font-medium mb-2 block'>TTS Provider</label>
					<Select
						value={selectedProvider?.id || ''}
						onValueChange={handleProviderSelect}
					>
						<SelectTrigger>
							<SelectValue placeholder='Select a voice provider...' />
						</SelectTrigger>
						<SelectContent>
							{TTS_PROVIDERS.map((provider) => (
								<SelectItem key={provider.id} value={provider.id}>
									<div className='flex items-center justify-between w-full'>
										<span>{provider.name}</span>
										<span
											className={`text-xs px-2 py-1 rounded ml-2 ${getQualityColor(
												provider.quality
											)}`}
										>
											{provider.quality}
										</span>
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				{selectedProvider && (
					<div className='space-y-4'>
						<div className='p-3 bg-muted rounded-lg'>
							<h4 className='font-semibold'>{selectedProvider.name}</h4>
							<p className='text-sm text-muted-foreground mb-2'>
								{selectedProvider.description}
							</p>
							<div className='flex items-center justify-between text-xs'>
								<span
									className={`px-2 py-1 rounded ${getQualityColor(
										selectedProvider.quality
									)}`}
								>
									{selectedProvider.quality} quality
								</span>
								<span className='text-muted-foreground'>
									{selectedProvider.pricing}
								</span>
							</div>
						</div>

						{selectedProvider.id !== 'web-speech-api' && (
							<div>
								<label className='text-sm font-medium mb-2 block'>
									API Key (Optional)
								</label>
								<Input
									type='password'
									placeholder={`Enter your ${selectedProvider.name} API key`}
									value={apiKey}
									onChange={(e) => setApiKey(e.target.value)}
								/>
								<p className='text-xs text-muted-foreground mt-1'>
									Required for premium features. Web Speech API works without an
									API key.
								</p>
							</div>
						)}

						<div>
							<label className='text-sm font-medium mb-2 block'>
								Voice Selection
							</label>
							<Select
								value={selectedVoice?.id || ''}
								onValueChange={handleVoiceSelect}
							>
								<SelectTrigger>
									<SelectValue placeholder='Select a voice...' />
								</SelectTrigger>
								<SelectContent>
									{selectedProvider.voices.map((voice) => (
										<SelectItem key={voice.id} value={voice.id}>
											<div className='flex items-center gap-2'>
												<span
													className={
														voice.gender === 'male'
															? 'text-blue-600'
															: 'text-pink-600'
													}
												>
													{voice.gender === 'male' ? '♂' : '♀'}
												</span>
												{voice.name}
												{voice.accent && (
													<span className='text-xs text-muted-foreground'>
														({voice.accent})
													</span>
												)}
											</div>
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						{selectedVoice && (
							<div className='p-3 bg-muted rounded-lg'>
								<h5 className='font-medium'>{selectedVoice.name}</h5>
								<div className='flex items-center gap-2 text-sm text-muted-foreground'>
									<span>{selectedVoice.language}</span>
									<span>•</span>
									<span
										className={
											selectedVoice.gender === 'male'
												? 'text-blue-600'
												: 'text-pink-600'
										}
									>
										{selectedVoice.gender}
									</span>
									{selectedVoice.accent && (
										<>
											<span>•</span>
											<span>{selectedVoice.accent}</span>
										</>
									)}
								</div>
								{selectedVoice.description && (
									<p className='text-xs text-muted-foreground mt-1'>
										{selectedVoice.description}
									</p>
								)}
							</div>
						)}

						<div className='border-t pt-4'>
							<label className='text-sm font-medium mb-2 block'>
								Test Voice
							</label>
							<div className='space-y-2'>
								<Input
									placeholder='Enter text to test the voice...'
									value={testText}
									onChange={(e) => setTestText(e.target.value)}
								/>
								<div className='flex items-center justify-between'>
									<Button
										onClick={handleTestVoice}
										disabled={!selectedVoice || isTestingVoice || !testText}
										size='sm'
									>
										{isTestingVoice ? 'Testing...' : 'Test Voice'}
									</Button>
									<span className='text-xs text-muted-foreground'>
										{getEstimatedCost()}
									</span>
								</div>
							</div>
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	)
}
