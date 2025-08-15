import { generateText } from 'ai'
import { createOllama } from 'ollama-ai-provider'
import type {
	DJPersona,
	CommentaryContext,
	CommentaryTrigger,
} from '@/types/dj'

// Initialize Ollama provider for local qwen3:4b model
// Configure Ollama provider for AI SDK v4
const ollama = createOllama({
	baseURL: 'http://localhost:11434/api',
})

export class AICommentaryService {
	private static instance: AICommentaryService

	static getInstance(): AICommentaryService {
		if (!AICommentaryService.instance) {
			AICommentaryService.instance = new AICommentaryService()
		}
		return AICommentaryService.instance
	}

	/**
	 * Generate DJ commentary for a given context and persona
	 */
	async generateCommentary(
		persona: DJPersona,
		context: CommentaryContext,
		trigger: CommentaryTrigger
	): Promise<string> {
		try {
			const prompt = this.buildPrompt(persona, context, trigger)

			const { text } = await generateText({
				model: ollama('qwen3:4b'), // Using qwen3:4b model locally
				prompt,
			})

			// Remove <think></think> sections and extract only the spoken commentary
			const cleanedText = text
				.replace(/<think>[\s\S]*?<\/think>/gi, '') // Remove all <think></think> blocks
				.trim()
				.replace(/^\s*\n+/g, '') // Remove leading whitespace and newlines

			return cleanedText
		} catch (error) {
			console.error('Error generating AI commentary:', error)
			return this.getFallbackCommentary(context, trigger)
		}
	}

	/**
	 * Build the prompt for AI generation
	 */
	private buildPrompt(
		persona: DJPersona,
		context: CommentaryContext,
		trigger: CommentaryTrigger
	): string {
		const {
			currentTrack,
			previousTrack,
			nextTrack,
			timeOfDay,
			playlistContext,
		} = context

		let prompt = `${persona.systemPrompt}\n\n`

		// Add context based on trigger type
		switch (trigger.type) {
			case 'intro':
				prompt += `Generate a brief intro for the song that is about to play: "${currentTrack.name}" by ${currentTrack.artist} from the album "${currentTrack.album}". Use present tense language like "This is...", "Here's...", "Now playing...", "Coming up...". Be quick and engaging - 15-25 words max.`
				if (currentTrack.genre) {
					prompt += ` Genre: ${currentTrack.genre}.`
				}
				break

			case 'outro':
				prompt += `Generate a brief outro for the song that just finished playing: "${currentTrack.name}" by ${currentTrack.artist}. Use past tense language like "That was...", "You just heard...", "Beautiful...". Keep it short and sweet - 15-25 words max.`
				if (nextTrack) {
					prompt += ` The next song will be "${nextTrack.name}" by ${nextTrack.artist}.`
				}
				break

			case 'between_songs':
				prompt += `Generate a transition between songs.`
				if (previousTrack) {
					prompt += ` We just heard "${previousTrack.name}" by ${previousTrack.artist}.`
				}
				prompt += ` Coming up next: "${currentTrack.name}" by ${currentTrack.artist}.`
				break

			case 'periodic':
				prompt += `Generate a brief periodic comment about the current song "${currentTrack.name}" by ${currentTrack.artist}". Keep it conversational and under 20 words.`
				break

			case 'manual':
				prompt += `Generate a short comment about the current song "${currentTrack.name}" by ${currentTrack.artist}". Be engaging but concise - under 25 words.`
				break
		}

		// Add additional context
		if (timeOfDay) {
			prompt += ` Time of day: ${timeOfDay}.`
		}

		if (playlistContext) {
			prompt += ` Playlist context: ${playlistContext}.`
		}

		prompt += `\n\nImportant: Your response must mention the song title "${currentTrack.name}" and artist "${currentTrack.artist}" in your commentary. Keep it brief and punchy - aim for 15-30 words maximum. Be natural and conversational, but concise like a real radio DJ. Respond only with the DJ commentary, no additional text or formatting.`

		return prompt
	}

	/**
	 * Get fallback commentary when AI generation fails
	 */
	private getFallbackCommentary(
		context: CommentaryContext,
		trigger: CommentaryTrigger
	): string {
		const { currentTrack } = context

		const fallbacks = {
			intro: [
				`Here's "${currentTrack.name}" by ${currentTrack.artist}!`,
				`Now playing: ${currentTrack.name}`,
				`Let's dive into this track by ${currentTrack.artist}`,
			],
			outro: [
				`That was "${currentTrack.name}" by ${currentTrack.artist}`,
				`Beautiful track from ${currentTrack.artist}`,
				`Hope you enjoyed that one!`,
			],
			between_songs: [
				`Coming up next, we have ${currentTrack.name}`,
				`Here's another great track for you`,
				`Let's keep the music going`,
			],
			periodic: [
				`This is ${currentTrack.name} by ${currentTrack.artist}`,
				`Great choice on this track`,
				`Really loving this song`,
			],
			manual: [
				`${currentTrack.name} by ${currentTrack.artist}`,
				`Enjoying this track`,
				`Good vibes with this one`,
			],
		}

		const options = fallbacks[trigger.type] || fallbacks.manual
		return options[Math.floor(Math.random() * options.length)]
	}

	/**
	 * Check if Ollama is available and qwen model is installed
	 */
	async checkOllamaStatus(): Promise<{
		available: boolean
		hasQwen: boolean
		error?: string
	}> {
		try {
			const response = await fetch('http://localhost:11434/api/tags')
			if (!response.ok) {
				return {
					available: false,
					hasQwen: false,
					error: 'Ollama server not responding',
				}
			}

			const data = await response.json()
			const models = data.models || []
			const hasQwen = models.some(
				(model: any) =>
					model.name.includes('qwen') || model.name.includes('qwen2.5')
			)

			return { available: true, hasQwen }
		} catch (error) {
			return {
				available: false,
				hasQwen: false,
				error: error instanceof Error ? error.message : 'Unknown error',
			}
		}
	}

	/**
	 * Install qwen model via Ollama (if not already installed)
	 */
	async installQwenModel(): Promise<boolean> {
		try {
			const response = await fetch('http://localhost:11434/api/pull', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					name: 'qwen3:4b',
				}),
			})

			return response.ok
		} catch (error) {
			console.error('Error installing qwen model:', error)
			return false
		}
	}
}
