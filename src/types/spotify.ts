export interface SpotifyTrack {
	id: string
	name: string
	artists: Array<{
		id: string
		name: string
	}>
	album: {
		id: string
		name: string
		images: Array<{
			url: string
			height: number
			width: number
		}>
	}
	duration_ms: number
	preview_url: string | null
	external_urls: {
		spotify: string
	}
}

export interface SpotifyPlaybackState {
	device: {
		id: string
		is_active: boolean
		is_private_session: boolean
		is_restricted: boolean
		name: string
		type: string
		volume_percent: number
	}
	shuffle_state: boolean
	repeat_state: 'track' | 'context' | 'off'
	timestamp: number
	context: {
		external_urls: {
			spotify: string
		}
		href: string
		type: string
		uri: string
	} | null
	progress_ms: number
	item: SpotifyTrack | null
	currently_playing_type: 'track' | 'episode' | 'ad' | 'unknown'
	actions: {
		disallows: {
			interrupting_playback?: boolean
			pausing?: boolean
			resuming?: boolean
			seeking?: boolean
			skipping_next?: boolean
			skipping_prev?: boolean
			toggling_repeat_context?: boolean
			toggling_shuffle?: boolean
			toggling_repeat_track?: boolean
			transferring_playback?: boolean
		}
	}
	is_playing: boolean
}

export interface SpotifyAuthConfig {
	clientId: string
	redirectUri: string
	scopes: string[]
}
