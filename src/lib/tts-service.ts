export interface TTSProvider {
	id: string
	name: string
	description: string
	pricing: string
	quality: 'basic' | 'good' | 'premium' | 'studio'
	voices: TTSVoice[]
	apiKey?: string
}

export interface TTSVoice {
	id: string
	name: string
	language: string
	gender: 'male' | 'female' | 'neutral'
	accent?: string
	description?: string
	sampleUrl?: string
}

export interface TTSRequest {
	text: string
	voice: TTSVoice
	provider: TTSProvider
	settings?: {
		speed?: number
		pitch?: number
		volume?: number
		stability?: number
		clarity?: number
	}
}

export interface TTSResult {
	audioUrl: string
	audioBlob: Blob
	duration: number
	provider: string
	voice: string
}

// Available TTS Providers with cost analysis
export const TTS_PROVIDERS: TTSProvider[] = [
	{
		id: 'elevenlabs',
		name: 'ElevenLabs',
		description: 'Premium AI voices with emotional control and voice cloning',
		pricing: '$0.18-0.30 per 1K chars (premium quality)',
		quality: 'studio',
		voices: [
			{
				id: 'pNInz6obpgDQGcFmaJgB',
				name: 'Adam',
				language: 'en-US',
				gender: 'male',
				description: 'Deep, authoritative voice',
			},
			{
				id: 'ErXwobaYiN019PkySvjV',
				name: 'Antoni',
				language: 'en-US',
				gender: 'male',
				description: 'Warm, friendly narrator',
			},
			{
				id: 'VR6AewLTigWG4xSOukaG',
				name: 'Arnold',
				language: 'en-US',
				gender: 'male',
				description: 'Crisp, clear voice',
			},
			{
				id: 'EXAVITQu4vr4xnSDxMaL',
				name: 'Bella',
				language: 'en-US',
				gender: 'female',
				description: 'Soft, gentle voice',
			},
			{
				id: 'XB0fDUnXU5powFXDhCwa',
				name: 'Charlotte',
				language: 'en-US',
				gender: 'female',
				description: 'Professional, clear',
			},
			{
				id: 'onwK4e9ZLuTAKqWW03F9',
				name: 'Daniel',
				language: 'en-US',
				gender: 'male',
				description: 'British accent, sophisticated',
			},
		],
	},
	{
		id: 'google-cloud-tts',
		name: 'Google Cloud Text-to-Speech',
		description: 'Reliable cloud TTS with Neural2 voices',
		pricing: '$0.016 per 1K chars (Neural2 voices)',
		quality: 'good',
		voices: [
			{
				id: 'en-US-Neural2-A',
				name: 'Neural2 Male A',
				language: 'en-US',
				gender: 'male',
			},
			{
				id: 'en-US-Neural2-C',
				name: 'Neural2 Female C',
				language: 'en-US',
				gender: 'female',
			},
			{
				id: 'en-US-Neural2-D',
				name: 'Neural2 Male D',
				language: 'en-US',
				gender: 'male',
			},
			{
				id: 'en-US-Neural2-F',
				name: 'Neural2 Female F',
				language: 'en-US',
				gender: 'female',
			},
			{
				id: 'en-GB-Neural2-A',
				name: 'Neural2 Male A (British)',
				language: 'en-GB',
				gender: 'male',
				accent: 'British',
			},
			{
				id: 'en-GB-Neural2-B',
				name: 'Neural2 Female B (British)',
				language: 'en-GB',
				gender: 'female',
				accent: 'British',
			},
		],
	},
	{
		id: 'amazon-polly',
		name: 'Amazon Polly',
		description: 'AWS text-to-speech with neural voices',
		pricing: '$0.016 per 1K chars (Neural voices)',
		quality: 'good',
		voices: [
			{
				id: 'Matthew',
				name: 'Matthew',
				language: 'en-US',
				gender: 'male',
				description: 'Young adult, conversational',
			},
			{
				id: 'Joanna',
				name: 'Joanna',
				language: 'en-US',
				gender: 'female',
				description: 'Professional, clear',
			},
			{
				id: 'Justin',
				name: 'Justin',
				language: 'en-US',
				gender: 'male',
				description: 'Young adult, energetic',
			},
			{
				id: 'Ivy',
				name: 'Ivy',
				language: 'en-US',
				gender: 'female',
				description: 'Young adult, friendly',
			},
			{
				id: 'Kevin',
				name: 'Kevin',
				language: 'en-US',
				gender: 'male',
				description: 'Young adult, conversational',
			},
			{
				id: 'Salli',
				name: 'Salli',
				language: 'en-US',
				gender: 'female',
				description: 'Professional, warm',
			},
		],
	},
	{
		id: 'web-speech-api',
		name: 'Web Speech API',
		description: 'Free browser-based TTS (basic quality)',
		pricing: 'Free (browser-based)',
		quality: 'basic',
		voices: [
			{
				id: 'default-male',
				name: 'Default Male',
				language: 'en-US',
				gender: 'male',
			},
			{
				id: 'default-female',
				name: 'Default Female',
				language: 'en-US',
				gender: 'female',
			},
		],
	},
	{
		id: 'azure-tts',
		name: 'Azure Cognitive Services',
		description: 'Microsoft Azure TTS with premium neural voices',
		pricing: '$0.016 per 1K chars (Neural voices)',
		quality: 'premium',
		voices: [
			{
				id: 'en-US-AriaNeural',
				name: 'Aria (Female)',
				language: 'en-US',
				gender: 'female',
				description: 'Natural, versatile',
			},
			{
				id: 'en-US-GuyNeural',
				name: 'Guy (Male)',
				language: 'en-US',
				gender: 'male',
				description: 'Professional, clear',
			},
			{
				id: 'en-US-JennyNeural',
				name: 'Jenny (Female)',
				language: 'en-US',
				gender: 'female',
				description: 'Friendly, warm',
			},
			{
				id: 'en-US-DavisNeural',
				name: 'Davis (Male)',
				language: 'en-US',
				gender: 'male',
				description: 'Professional, authoritative',
			},
		],
	},
]

export class TTSService {
	private static instance: TTSService
	// private activeProvider: TTSProvider | null = null
	private audioQueue: HTMLAudioElement[] = []

	static getInstance(): TTSService {
		if (!TTSService.instance) {
			TTSService.instance = new TTSService()
		}
		return TTSService.instance
	}

	/**
	 * Set the active TTS provider
	 */
	setProvider(providerId: string, _apiKey?: string): boolean {
		const provider = TTS_PROVIDERS.find((p) => p.id === providerId)
		if (!provider) {
			console.error(`Provider ${providerId} not found`)
			return false
		}

		// this.activeProvider = { ...provider, apiKey }
		// Provider set successfully
		return true
	}

	/**
	 * Generate speech from text
	 */
	async generateSpeech(request: TTSRequest): Promise<TTSResult> {
		const { provider } = request

		switch (provider.id) {
			case 'web-speech-api':
				return this.generateWebSpeechAPI(request)
			case 'google-cloud-tts':
				return this.generateGoogleCloudTTS(request)
			case 'elevenlabs':
				return this.generateElevenLabsTTS(request)
			case 'amazon-polly':
				return this.generateAmazonPollyTTS(request)
			case 'azure-tts':
				return this.generateAzureTTS(request)
			default:
				throw new Error(`Unsupported provider: ${provider.id}`)
		}
	}

	/**
	 * Web Speech API implementation (free, basic quality)
	 */
	private async generateWebSpeechAPI(request: TTSRequest): Promise<TTSResult> {
		return new Promise((resolve, reject) => {
			if (!('speechSynthesis' in window)) {
				reject(new Error('Web Speech API not supported'))
				return
			}

			const utterance = new SpeechSynthesisUtterance(request.text)
			const voices = window.speechSynthesis.getVoices()

			// Find appropriate voice
			const voice = voices.find(
				(v) =>
					v.name.toLowerCase().includes(request.voice.gender) ||
					v.name.toLowerCase().includes('default')
			)

			if (voice) utterance.voice = voice
			if (request.settings?.speed) utterance.rate = request.settings.speed
			if (request.settings?.pitch) utterance.pitch = request.settings.pitch
			if (request.settings?.volume) utterance.volume = request.settings.volume

			utterance.onend = () => {
				// For Web Speech API, we don't need to return an audio URL since it plays directly
				// Create a dummy blob for interface compatibility
				const dummyBlob = new Blob(['dummy'], { type: 'audio/wav' })
				const audioUrl = URL.createObjectURL(dummyBlob)
				resolve({
					audioUrl,
					audioBlob: dummyBlob,
					duration: request.text.length * 0.1, // Rough estimate
					provider: request.provider.id,
					voice: request.voice.id,
				})
			}

			utterance.onerror = (error) => {
				console.error('Web Speech API error:', error)
				reject(
					new Error(`Web Speech API failed: ${error.error || 'Unknown error'}`)
				)
			}

			// Start speaking
			window.speechSynthesis.speak(utterance)
		})
	}

	/**
	 * Google Cloud TTS implementation
	 * Note: This would typically go through your backend to keep API keys secure
	 */
	private async generateGoogleCloudTTS(
		request: TTSRequest
	): Promise<TTSResult> {
		if (!request.provider.apiKey) {
			throw new Error('Google Cloud TTS API key required')
		}

		// In production, this should go through your backend
		const response = await fetch('/api/tts/google', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				text: request.text,
				voice: request.voice.id,
				settings: request.settings,
			}),
		})

		if (!response.ok) {
			throw new Error('Google Cloud TTS request failed')
		}

		const audioBlob = await response.blob()
		const audioUrl = URL.createObjectURL(audioBlob)

		return {
			audioUrl,
			audioBlob,
			duration: await this.getAudioDuration(audioUrl),
			provider: request.provider.id,
			voice: request.voice.id,
		}
	}

	/**
	 * ElevenLabs TTS implementation
	 */
	private async generateElevenLabsTTS(request: TTSRequest): Promise<TTSResult> {
		if (!request.provider.apiKey) {
			throw new Error('ElevenLabs API key required')
		}

		try {
			// Direct call to ElevenLabs API
			const response = await fetch(
				`https://api.elevenlabs.io/v1/text-to-speech/${request.voice.id}`,
				{
					method: 'POST',
					headers: {
						Accept: 'audio/mpeg',
						'Content-Type': 'application/json',
						'xi-api-key': request.provider.apiKey,
					},
					body: JSON.stringify({
						text: request.text,
						model_id: 'eleven_monolingual_v1',
						voice_settings: {
							stability: request.settings?.stability || 0.5,
							similarity_boost: request.settings?.clarity || 0.75,
							style: 0.0,
							use_speaker_boost: true,
						},
					}),
				}
			)

			if (!response.ok) {
				const errorText = await response.text()
				console.error('ElevenLabs API error:', response.status, errorText)
				throw new Error(
					`ElevenLabs API failed: ${response.status} - ${errorText}`
				)
			}

			const audioBlob = await response.blob()
			const audioUrl = URL.createObjectURL(audioBlob)

			return {
				audioUrl,
				audioBlob,
				duration: await this.getAudioDuration(audioUrl),
				provider: request.provider.id,
				voice: request.voice.id,
			}
		} catch (error) {
			console.error('ElevenLabs TTS error:', error)
			throw new Error(
				`ElevenLabs TTS failed: ${
					error instanceof Error ? error.message : 'Unknown error'
				}`
			)
		}
	}

	/**
	 * Amazon Polly TTS implementation
	 */
	private async generateAmazonPollyTTS(
		_request: TTSRequest
	): Promise<TTSResult> {
		// Implementation would go here
		throw new Error('Amazon Polly TTS not implemented yet')
	}

	/**
	 * Azure TTS implementation
	 */
	private async generateAzureTTS(_request: TTSRequest): Promise<TTSResult> {
		// Implementation would go here
		throw new Error('Azure TTS not implemented yet')
	}

	/**
	 * Get audio duration from URL
	 */
	private getAudioDuration(audioUrl: string): Promise<number> {
		return new Promise((resolve) => {
			const audio = new Audio(audioUrl)
			audio.onloadedmetadata = () => resolve(audio.duration)
			audio.onerror = () => resolve(0)
		})
	}

	/**
	 * Play generated audio
	 */
	async playAudio(audioUrl: string): Promise<void> {
		// For Web Speech API (dummy URL), we don't need to play anything since it already spoke
		if (audioUrl.includes('blob:') && audioUrl.length > 50) {
			// This is likely a real audio file, play it
			return new Promise((resolve, reject) => {
				const audio = new Audio(audioUrl)
				audio.onended = () => resolve()
				audio.onerror = () => reject(new Error('Audio playback failed'))
				audio.play().catch(reject)

				this.audioQueue.push(audio)
			})
		} else {
			// This is likely a dummy URL from Web Speech API, just resolve immediately
			return Promise.resolve()
		}
	}

	/**
	 * Stop all audio playback
	 */
	stopAllAudio(): void {
		this.audioQueue.forEach((audio) => {
			audio.pause()
			audio.currentTime = 0
		})
		this.audioQueue = []
	}

	/**
	 * Get estimated cost for TTS request
	 */
	getEstimatedCost(text: string, provider: TTSProvider): number {
		const charCount = text.length

		switch (provider.id) {
			case 'web-speech-api':
				return 0 // Free
			case 'google-cloud-tts':
			case 'amazon-polly':
			case 'azure-tts':
				return (charCount / 1000) * 0.016 // $0.016 per 1K chars
			case 'elevenlabs':
				return (charCount / 1000) * 0.24 // Average ElevenLabs pricing
			default:
				return 0
		}
	}
}
