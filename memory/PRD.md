# NIDALUM - AI-Powered Music Player PRD

## App Name
**NIDALUM** (en majuscules partout)

## Original Problem Statement
Application de lecteur musical avec design neon cyberpunk (#00FFAA/#FF00FF/#0A0A0F).
Fonctionnalites completes: lecteur audio, EQ 20 bandes Poweramp, DSP adaptatif IA,
monetisation 6.99EUR, scan fichiers locaux, responsive desktop/mobile.

## Role de l'IA dans NIDALUM
**L'IA ne genere PAS de musique.** Elle fait :
- Adaptive DSP - Ajustement EQ en temps reel selon le genre (Bass +8-12dB pour Electronic/Hip-Hop, +1dB pour Classical)
- Smart Playlists - Creation de playlists intelligentes depuis la bibliotheque
- Cover Generation - Generation/amelioration des covers d'albums
- Voice Control - Commande vocale (interface prete)

## Architecture
- **Frontend**: React.js, Tailwind CSS, Phosphor Icons, Lenis, Web Audio API
- **Backend**: FastAPI (Python) + httpx audio proxy
- **Database**: MongoDB
- **AI**: Emergent LLM Key (GPT-4o-mini)
- **Audio Tags**: Built-in ID3v2 parser (no external dependency)

## Design System (NE PAS MODIFIER)
- Cyan #00FFAA, Magenta #FF00FF, Background #0A0A0F
- Fonts: Orbitron (headings), Rajdhani (body)
- Glass-morphism, neon glows

## COMPLETED FEATURES

### Audio Playback (Fixed Apr 8)
- Backend proxy /api/audio/stream/{track_id} (CORS-safe)
- Lazy Web Audio API initialization after first play
- Single track playback, skip, seek, volume

### AI Adaptive DSP (Implemented Apr 8)
- 11 genre profiles: Electronic, Synthwave, Hip-Hop, Jazz, Pop, Indie, Lo-Fi, Funk, Ambient, Rock, Classical
- Fixed modes: Night Mode, Clarity+, Immersive, OFF
- Real-time EQ/bass/treble modification via Web Audio API
- Visual "IA ACTIVE" badge on player cover (e.g., "ELECTRONIC BOOST")
- Waveform visualizer (32 animated bars) reacts to DSP
- DSP status card in EQ screen with French explanations

### Scan Fichiers Locaux (Implemented Apr 8)
- "PARCOURIR MES FICHIERS" button in Library
- Desktop: showDirectoryPicker API (recursive scan up to 3 levels)
- Mobile: file input with accept="audio/*" multiple
- Built-in ID3v2 parser: title, artist, album, genre, embedded cover art
- Supported: MP3, FLAC, WAV, M4A, OGG, AAC, WMA, OPUS
- Progress bar during scan
- "MES FICHIERS" tab with local track count
- Local tracks play via blob URLs (no upload needed)

### Desktop Responsive (Implemented Apr 8)
- Sidebar navigation (HOME, SEARCH, LIBRARY, AI STUDIO)
- Bottom nav hidden on lg+ screens
- 4-column RECENT grid on desktop
- Side-by-side full player (cover left, controls right)
- Centered modals (EQ, Purchase, Queue, Sleep Timer)

### Equalizer (Poweramp style)
- 20-band parametric EQ, 13 presets, ON/OFF toggle
- Separate Bass & Treble controls
- Real-time audio visualizer

### Monetisation
- 30-day free trial banner, 6.99EUR lifetime purchase screen

### Other: Lyrics, Favorites, Search, AI Playlist, Gapless, ReplayGain, Sleep Timer, Dynamic Queue

## API Endpoints
- GET /api/tracks, /api/tracks/{id}, /api/tracks/{id}/lyrics
- GET /api/audio/stream/{track_id} (audio proxy)
- GET/POST/DELETE /api/favorites
- POST /api/ai/generate-playlist, /api/collector/search

## Test Results (Apr 8 - Iteration 7)
- Backend: 100% (20/20), Frontend: 100%

## Next Action Items
- P1: Voice Control (speech-to-text)
- P1: AI Cover Generation (image generation)
- P1: Component refactoring (App.js > 2600 lines)

## Backlog
- P2: Playlist management, Shuffle/repeat, Offline mode
