# 🎵 AI DJ Studio

A React web application that integrates with Spotify to create an AI-powered DJ experience with personalized commentary and voice synthesis.

## ✨ Features

- **Spotify Integration**: Connect your Spotify Premium account for music playback
- **AI DJ Personas**: Choose from pre-built DJ personalities or create custom ones
- **Local AI Commentary**: Uses qwen3:4b model via Ollama for generating DJ commentary
- **Voice Synthesis**: Multiple TTS providers from free Web Speech API to premium ElevenLabs
- **Real-time Commentary**: AI generates context-aware DJ commentary for your music
- **Modern UI**: Built with React 19, Vite, TailwindCSS v4, and shadcn/ui

## 🚀 Quick Start

### Prerequisites

1. **Node.js** (v20.19+ or v22.12+)
2. **Spotify Premium Account**
3. **Ollama** (for local AI)

### 1. Install Ollama & AI Model

```bash
# Install Ollama (macOS)
curl -fsSL https://ollama.ai/install.sh | sh

# Start Ollama
ollama serve

# Pull the qwen model (in another terminal)
ollama pull qwen3:4b
```

### 2. Setup Spotify Developer App

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add `http://localhost:5173` as a Redirect URI
4. Copy your Client ID

### 3. Clone and Setup Project

```bash
git clone <your-repo>
cd spotify-ai-dj
npm install
```

### 4. Environment Configuration

```bash
# Copy environment template
cp env.example .env

# Edit .env and add your Spotify Client ID
VITE_SPOTIFY_CLIENT_ID=your_spotify_client_id_here
```

### 5. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:5173` and start setting up your AI DJ!

## 🎛️ Setup Guide

### Step 1: Connect Spotify

- Click "Connect Spotify" and authorize the app
- Requires Spotify Premium for playback features

### Step 2: Choose DJ Persona

- Select from built-in personas:
  - **DJ Pulse**: High-energy club DJ
  - **DJ Zen**: Smooth lounge host
  - **DJ Classic**: Traditional radio DJ
  - **DJ Fire**: Hip-hop focused DJ
- Or create your own custom persona with system prompts

### Step 3: Configure Voice Synthesis

- **Free Option**: Web Speech API (basic quality)
- **Premium Options**:
  - Google Cloud TTS (~$0.016/1K chars)
  - ElevenLabs (~$0.18-0.30/1K chars, studio quality)
  - Amazon Polly (~$0.016/1K chars)
  - Azure TTS (~$0.016/1K chars)

### Step 4: Test Everything

- Use the "Generate Sample Commentary" to test your setup
- The AI will create DJ commentary based on your selected persona

## 🏗️ Architecture

```
Frontend (React + TypeScript)
├── Spotify Web API Integration
├── Spotify Web Playback SDK
├── Local AI (Ollama + qwen3:4b)
├── TTS Services (Multiple providers)
└── Modern UI (Tailwind + shadcn/ui)
```

## 🎤 AI Voice Options & Costs

| Provider         | Quality | Cost                | Best For             |
| ---------------- | ------- | ------------------- | -------------------- |
| Web Speech API   | Basic   | Free                | Testing, MVP         |
| Google Cloud TTS | Good    | $0.016/1K chars     | Production ready     |
| Amazon Polly     | Good    | $0.016/1K chars     | AWS integration      |
| Azure TTS        | Premium | $0.016/1K chars     | Enterprise           |
| ElevenLabs       | Studio  | $0.18-0.30/1K chars | Professional quality |

### Cost Example

- 50-word DJ comment ≈ 250 characters
- Google Cloud: ~$0.004 per comment
- ElevenLabs: ~$0.06 per comment

## 📦 Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: TailwindCSS v4, shadcn/ui
- **AI**: Ollama (qwen3:4b model), Vercel AI SDK
- **Music**: Spotify Web API, Spotify Web Playback SDK
- **Voice**: Multiple TTS providers
- **State**: React hooks, localStorage

## 🔮 MVP Features Implemented

✅ **Setup & Configuration**

- Spotify OAuth authentication
- DJ persona selection and custom creation
- TTS provider configuration
- Local AI model integration

✅ **AI Commentary Generation**

- Context-aware commentary based on track metadata
- Multiple DJ personality types
- Customizable system prompts
- Local qwen3:4b model integration

✅ **Voice Synthesis**

- Multiple TTS provider support
- Voice selection and testing
- Cost estimation
- Quality tiers from basic to studio

✅ **Modern UI**

- Responsive design
- Dark theme
- Component-based architecture
- Real-time status indicators

## 🚧 Next Phase Features

The following features are architected but not yet implemented:

- **Music Playback**: Spotify Web Playback SDK integration
- **Real-time Sync**: Audio timing between music and commentary
- **Commentary Triggers**: Intro/outro/periodic commentary
- **Playlist Integration**: Smart DJ commentary based on playlist context
- **Voice Cloning**: Custom voice training for personalized DJ voices

## 🛠️ Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Add new shadcn components
npx shadcn@latest add <component-name>
```

## 🐛 Troubleshooting

### Ollama Issues

```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Restart Ollama
ollama serve

# Reinstall qwen model
ollama pull qwen3:4b
```

### Spotify Issues

- Ensure you have Spotify Premium
- Check redirect URI matches exactly: `http://localhost:5173`
- Verify Client ID in environment variables

### Voice Synthesis Issues

- Start with Web Speech API (no API key needed)
- Check API key configuration for premium providers
- Verify browser supports Web Speech API

## 📄 License

MIT License - feel free to use this for your own AI DJ projects!

## 🎶 Have Fun!

Start mixing music with AI - your personalized DJ awaits! 🎧✨
