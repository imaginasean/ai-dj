export interface DJPersona {
	id: string
	name: string
	description: string
	systemPrompt: string
	voice?: {
		provider: string
		voiceId: string
		settings?: Record<string, any>
	}
	style: {
		energyLevel: 'low' | 'medium' | 'high'
		genre: string[]
		personality: string[]
	}
}

export interface CommentaryContext {
	currentTrack: {
		name: string
		artist: string
		album: string
		genre?: string
		year?: number
		energy?: number
	}
	previousTrack?: {
		name: string
		artist: string
	}
	nextTrack?: {
		name: string
		artist: string
	}
	timeOfDay: string
	playlistContext?: string
	userMood?: string
}

export interface CommentaryTrigger {
	type: 'intro' | 'outro' | 'between_songs' | 'periodic' | 'manual'
	timing: {
		beforeTrackEnd?: number // seconds before track ends
		afterTrackStart?: number // seconds after track starts
		periodicInterval?: number // seconds between periodic comments
	}
}

export interface AICommentary {
	id: string
	text: string
	audioUrl?: string
	duration?: number
	trigger: CommentaryTrigger
	persona: string
	timestamp: number
	status: 'generating' | 'ready' | 'playing' | 'completed' | 'error'
}
