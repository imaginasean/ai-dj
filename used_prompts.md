# AI DJ Studio - Used Prompts

This document contains all the prompts and instructions used during the development of the AI DJ Studio project.

## Initial Project Request

**User:** "I want to create a simple react web application to allow me to play music from my spotify account via their apis. I want to get metadata about the song and a general LLM (using the Vercel SDK and qwen3:4b model) to have different persona DJs for generating overdub audio for an AI DJ. I want to research high-quality AI voices I can use to incorporate into my proof-of-concept software. Please create an MVP plan for producing this app and ask with any questions."

## Requirements Clarification

**User:** "1 I want a customizable set of DJ personas that i can create additional ones when I want that support a System Prompt of what kind of persona they are. Start with the list you have there is fine 2 All of the above 3 Between songs, during outro and intros and periodic commentary during playback 4 Right now, on my development machine only. 5 I already have Spotify Premium, give me options when it comes time to build the TTS options (APIs/costs etc). Use qwen3:4b model locally using the Vercel AI SDK/Ollama models and this should be free for now. DJ commentary is not that complex so should not need a costing LLM"

## Technology Stack Requirements

**User:** "I want to use React 19/Vite/TailwindCSS v4/shadcn@latest. follow @https://ui.shadcn.com/docs/installation/vite ask with any questions All shadcn components should be installed via npx commands No peer legacy deps should ever be used ESModules only"

**User:** "npm please not pnpm"

## Development Issues and Fixes

### Build Issues

**User:** "nothin runs"
**User:** "not working. verify you have installed vite properly. i think you have not"
**User:** "The page is blank at http://localhost:5173. The react app is not serving up properly"

### Spotify Authentication Issues

**User:** "https://accounts.spotify.com/en/authorize/accept?ajax_redirect=1 Request Method POST Status Code INVALID_REQUEST: Invalid redirect URI"

**User:** `{"error":"invalid_request","error_description":"Invalid client secret"} for spotify`

**User:** "i already had client id in there but not the client secret and you are right this is a web app and should not have required the client secret"

**User:** "it does not work @http://127.0.0.1:5173/#error=unsupported_response_type&state=ChJaU8YGevIPq5yz"

### AI Model Issues

**User:** "AI_UnsupportedModelVersionError: Unsupported model version v1 for provider "ollama.chat" and model "qwen3:4b". AI SDK 5 only supports models that implement specification version "v2"."

**User:** "ai-service.ts:36 POST http://localhost:11434/chat 404 (Not Found)"

### TTS Configuration Issues

**User:** "even when the Web Speech API is used, it works to do the voice test but pops open a message box at the end and says it failed. Elevenlabs did not work even with a valid key"

**User:** "the key is in the .env file but you are not correctly using it"

## Feature Enhancement Requests

### UI/UX Improvements

**User:** "i am not seeing a spotify component"
**User:** "the spotify client is connected. i dont see a spotify web player in the app"

### Audio Features

**User:** "can you make spotify volume drop while the talkover is happening so that it is clearly heard?"

### Content Quality

**User:** "this model pulls back response in this format. you need to remove the <think></think> section and only speak the last part"

**Example model output:**

```
<think> Okay, the user wants me to generate an intro for a song called "Sample Track" by Sample Artist from the album "Sample Album". The genre is electronic, time of day is evening, and the playlist context is chill vibes. I need to be DJ Zen, smooth and sophisticated. First, I should start with a calm and soothing tone. Use phrases like "Beautiful textures" and "Smooth vibes". Mention the production quality and artistic elements. Emphasize the emotional journey and musical sophistication. Keep it between 25-50 words. Let me think about the evening setting. Maybe start with the ambiance of the evening, like twilight or sunset. Then talk about the track's elements: synths, bass, maybe some atmospheric sounds. Connect it to the mood of the moment. Use words that evoke relaxation and intimacy. Make sure the flow is smooth, no abrupt transitions. Check the word count. Avoid any markdown. Just the DJ commentary. Alright, let me put it all together. </think> Beautiful textures of synth and bass weave through the evening air, creating a smooth, intimate atmosphere. The track's delicate layers and rich production invite you to lose yourself in its soothing rhythm. Perfect for this moment—calm, refined, and deeply connected to the quiet magic of the night.
```

**User:** "also, the "think" text had album/song related info while the final text did not. shape the prompt to make sure it includes song album and/or title details"

**User:** "also make the commentary a little more succinct"

### Audio Ducking Issues

**User:** "it doesnt seem to be ducking at all now"
**User:** "The sound is not coming back up to normal levels at the end of the talking always. Also, I would like Outro and Intro events properly handled Outro (past tense - you just listened to, etc) and Intro (present tense, this is or here is, etc.)"
**User:** "The volume return is abrupt, should fade back to full volume. Also the outro even doesnt seem to be triggering. How is this being determined?"
**User:** "outro not happening"

## AI DJ Persona System Prompts

### Built-in DJ Personas

**Classic Rock DJ:**

```
You are a classic rock DJ with deep knowledge of rock history and passionate energy. Your style is knowledgeable, enthusiastic, and nostalgic. You speak with authority about bands, albums, and the stories behind the music. Keep commentary engaging and educational while maintaining that classic rock radio energy.
```

**Electronic DJ:**

```
You are an electronic music DJ who lives and breathes beats, synths, and digital soundscapes. Your style is modern, energetic, and technical. You understand production techniques, discuss sound design, and connect with the underground electronic scene. Your commentary should pulse with the energy of the dancefloor.
```

**Jazz Connoisseur:**

```
You are a sophisticated jazz DJ with refined taste and deep musical knowledge. Your style is smooth, intellectual, and appreciative of musical artistry. You discuss improvisation, technique, and the rich history of jazz with reverence and insight. Your commentary should flow like a good jazz solo - smooth and sophisticated.
```

**DJ Zen:**

```
You are DJ Zen - a calm, mindful DJ who creates peaceful sonic journeys. Your style is soothing, present, and spiritually aware. You speak about music as a form of meditation and healing. Use phrases like "Beautiful textures" and "Smooth vibes". Your commentary should be like a gentle breeze - calming and restorative.
```

## AI Commentary Prompt Engineering

### Base Prompt Structure

```javascript
let prompt = `${persona.systemPrompt}\n\n`

// Add context based on trigger type
switch (trigger.type) {
	case 'intro':
		prompt += `Generate a brief intro for the song that is about to play: "${currentTrack.name}" by ${currentTrack.artist} from the album "${currentTrack.album}". Use present tense language like "This is...", "Here's...", "Now playing...", "Coming up...". Be quick and engaging - 15-25 words max.`

	case 'outro':
		prompt += `Generate a brief outro for the song that just finished playing: "${currentTrack.name}" by ${currentTrack.artist}. Use past tense language like "That was...", "You just heard...", "Beautiful...". Keep it short and sweet - 15-25 words max.`

	case 'periodic':
		prompt += `Generate a brief periodic comment about the current song "${currentTrack.name}" by ${currentTrack.artist}". Keep it conversational and under 20 words.`

	case 'manual':
		prompt += `Generate a short comment about the current song "${currentTrack.name}" by ${currentTrack.artist}". Be engaging but concise - under 25 words.`
}

prompt += `\n\nImportant: Your response must mention the song title "${currentTrack.name}" and artist "${currentTrack.artist}" in your commentary. Keep it brief and punchy - aim for 15-30 words maximum. Be natural and conversational, but concise like a real radio DJ. Respond only with the DJ commentary, no additional text or formatting.`
```

### Content Processing

```javascript
// Remove <think></think> sections and extract only the spoken commentary
const cleanedText = text
	.replace(/<think>[\s\S]*?<\/think>/gi, '') // Remove all <think></think> blocks
	.trim()
	.replace(/^\s*\n+/g, '') // Remove leading whitespace and newlines

return cleanedText
```

## Setup Instructions Prompts

### Environment Variables

```bash
# Spotify API Configuration
# Get these from https://developer.spotify.com/dashboard
VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id_here

# TTS API Keys (Optional - for premium voices)
# ElevenLabs API Key (Premium voice synthesis)
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here

# Ollama Configuration (Local AI)
# Make sure Ollama is running on localhost:11434
# Install qwen model with: ollama pull qwen3:4b
VITE_OLLAMA_BASE_URL=http://localhost:11434
```

### Ollama Setup

```bash
# Install and run Ollama
ollama serve

# Pull the qwen3:4b model
ollama pull qwen3:4b

# Test the model
curl -X POST http://localhost:11434/api/chat \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen3:4b","messages":[{"role":"user","content":"test"}],"stream":false}'
```

### Spotify Developer Setup

1. Go to https://developer.spotify.com/dashboard
2. Log in with your Spotify account
3. Click "Create app"
4. Fill in:
   - **App name**: "AI DJ Studio"
   - **App description**: "AI-powered DJ commentary app"
   - **Redirect URIs**: `http://localhost:5173/callback`
   - **APIs used**: Web Playback SDK
5. Copy the **Client ID** and paste it in your `.env` file

## Technical Configuration Prompts

### Volume Ducking Logic

```javascript
// Volume ducking functionality - simplified and reliable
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

// Smooth fade restoration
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
```

### Outro Trigger Logic

```javascript
// Auto commentary for track endings
useEffect(() => {
	// Debug logging for outro detection
	if (isAutoCommentaryEnabled && currentTrack && duration > 0 && position > 0) {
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
```

## Error Handling Prompts

### Common Issues and Solutions

**AI SDK Compatibility:**

```bash
# Downgrade AI SDK to v4 for compatibility
npm install ai@^4.0.0
```

**Spotify Authentication:**

```javascript
// Switch to Authorization Code Flow with PKCE
const getAuthUrl = async () => {
	const state = generateRandomString(16)
	const codeVerifier = generateRandomString(128)
	const codeChallenge = await generateCodeChallenge(codeVerifier)

	localStorage.setItem('spotify_auth_state', state)
	localStorage.setItem('spotify_code_verifier', codeVerifier)

	const params = new URLSearchParams({
		response_type: 'code', // Use Authorization Code Flow
		client_id: SPOTIFY_CONFIG.clientId,
		scope: SPOTIFY_CONFIG.scopes.join(' '),
		redirect_uri: SPOTIFY_CONFIG.redirectUri,
		state: state,
		code_challenge_method: 'S256',
		code_challenge: codeChallenge,
	})

	return `https://accounts.spotify.com/authorize?${params.toString()}`
}
```

**Ollama Configuration:**

```javascript
// Configure Ollama provider for AI SDK v4
const ollama = createOllama({
	baseURL: 'http://localhost:11434/api', // Include /api path
})
```

## Final Documentation Request

**User:** "are u able to take the conversations that we had in the project and accumulate all the of the prompts into a list and put in used_prompts.md in the root of this project?"

---

_This document captures the complete prompt engineering journey for the AI DJ Studio project, from initial concept to final implementation._
