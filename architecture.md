# AI DJ Studio - Architecture Overview

## System Architecture

The AI DJ Studio is a React-based web application that combines Spotify music playback with AI-generated DJ commentary and voice synthesis to create an autonomous radio DJ experience.

## Core Components

### 1. Frontend Stack

- **React 19** - Modern UI framework with concurrent features
- **Vite** - Fast build tool and development server
- **TailwindCSS v4** - Utility-first CSS framework
- **shadcn/ui** - Component library built on Radix UI
- **TypeScript** - Type safety and developer experience

### 2. Music Integration

- **Spotify Web API** - Authentication and metadata retrieval
- **Spotify Web Playback SDK** - In-browser music playback control
- **OAuth 2.0 with PKCE** - Secure authentication without client secrets

### 3. AI Commentary System

- **Ollama** - Local LLM server (qwen3:4b model)
- **Vercel AI SDK v4** - LLM integration and text generation
- **Custom Prompt Engineering** - Context-aware commentary generation

### 4. Voice Synthesis

- **Web Speech API** - Free browser-based TTS
- **ElevenLabs API** - Premium voice synthesis service
- **Audio Management** - Playback control and volume ducking

## Data Flow Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Spotify API   │    │  Local Ollama   │    │   TTS Service   │
│                 │    │   qwen3:4b      │    │ (Web/ElevenLabs)│
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          │ Track Metadata       │ Commentary Text      │ Audio Output
          │                      │                      │
          ▼                      ▼                      ▼
┌────────────────────────────────────────────────────────────────┐
│                     React Frontend                             │
│                                                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   Spotify   │  │ Music Player│  │   AI Commentary Panel   │ │
│  │    Auth     │  │  Component  │  │                         │ │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘ │
│                                                                │
│  ┌─────────────┐  ┌─────────────┐                              │
│  │ DJ Persona  │  │ TTS Config  │                              │
│  │  Selector   │  │  Component  │                              │
│  └─────────────┘  └─────────────┘                              │
└────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Core Services

#### 1. **SpotifyAuth** (`/lib/spotify-auth.ts`)

- Handles OAuth 2.0 PKCE authentication flow
- Manages access tokens and refresh logic
- Provides secure API communication

#### 2. **SpotifyPlayer** (`/lib/spotify-player.ts`)

- Integrates Spotify Web Playback SDK
- Manages music playback state and controls
- Emits real-time track and position updates

#### 3. **AICommentaryService** (`/lib/ai-service.ts`)

- Connects to local Ollama server
- Generates context-aware DJ commentary
- Processes qwen3:4b model responses

#### 4. **TTSService** (`/lib/tts-service.ts`)

- Manages multiple TTS providers
- Handles voice synthesis and audio playback
- Supports both free and premium services

### UI Components

#### 1. **DJStudio** (`/components/DJStudio.tsx`)

- Main orchestrator component
- Manages global application state
- Coordinates service interactions

#### 2. **MusicPlayer** (`/components/MusicPlayer.tsx`)

- Displays current track information
- Provides playback controls (play/pause/skip)
- Shows progress and album artwork

#### 3. **AICommentaryPanel** (`/components/AICommentaryPanel.tsx`)

- Handles commentary generation triggers
- Manages auto/manual commentary modes
- Displays commentary history

#### 4. **SpotifyAuth** (`/components/SpotifyAuth.tsx`)

- User authentication interface
- Connection status display
- Login/logout functionality

## Audio Processing Pipeline

### 1. Track Detection

```
Spotify Player → Track Change Event → Commentary Trigger
```

### 2. Commentary Generation

```
DJ Persona + Track Context → Ollama qwen3:4b → Clean Text Output
```

### 3. Voice Synthesis

```
Commentary Text → TTS Service → Audio Blob → Playback
```

### 4. Volume Ducking

```
Commentary Start → Duck Spotify (15%) → Play TTS → Fade Restore (2s)
```

## Commentary Trigger System

### Automatic Triggers

- **Intro**: Triggered immediately when new track starts
- **Outro**: Triggered 5-20 seconds before track ends
- **Periodic**: Manual trigger during playback

### Manual Triggers

- **Manual Commentary**: On-demand generation
- **Voice Testing**: TTS service verification

## Data Models

### Track Information

```typescript
interface SpotifyTrack {
	id: string
	name: string
	artists: Array<{ id: string; name: string }>
	album: { id: string; name: string; images: Image[] }
	duration_ms: number
	external_urls: { spotify: string }
}
```

### DJ Persona

```typescript
interface DJPersona {
	id: string
	name: string
	description: string
	systemPrompt: string
	voice?: string
	style: string
}
```

### Commentary Context

```typescript
interface CommentaryContext {
	currentTrack: TrackInfo
	timeOfDay: 'morning' | 'afternoon' | 'evening'
	playlistContext: string
	previousTrack?: TrackInfo
	nextTrack?: TrackInfo
}
```

## Security & Privacy

### Local Processing

- **AI Model**: Runs locally via Ollama (no external AI API calls)
- **No Data Storage**: Commentary is ephemeral and not persisted
- **Secure Auth**: Uses PKCE flow without client secrets

### API Integration

- **Spotify**: Read-only access to user's music
- **TTS Services**: Optional external API calls for premium voices
- **Environment Variables**: Secure storage of API credentials

## Scalability Considerations

### Performance

- **Real-time Updates**: 1-second polling for track position
- **Efficient Commentary**: 15-30 word limit for fast TTS
- **Memory Management**: Cleanup of audio blobs and timeouts

### Extensibility

- **Modular DJ Personas**: Easy to add new personalities
- **TTS Provider Abstraction**: Support for multiple voice services
- **Commentary Types**: Extensible trigger system

## Development Workflow

### Local Development

1. **Ollama Server**: Local AI model serving
2. **Spotify App**: Developer dashboard configuration
3. **Environment Setup**: API keys and configuration
4. **Hot Reload**: Vite development server

### Production Considerations

- **Build Optimization**: Vite production build
- **Chunking Strategy**: Code splitting for better performance
- **Error Handling**: Graceful degradation of services

---

_This architecture enables a seamless AI DJ experience by combining real-time music data, intelligent commentary generation, and professional audio ducking in a modern web application._
