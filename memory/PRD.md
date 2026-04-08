# NIDALUM - AI-Powered Music Player PRD

## App Name
**NIDALUM** (en majuscules partout)

## Original Problem Statement
Application de lecteur musical avec design neon cyberpunk (#00FFAA/#FF00FF/#0A0A0F).
Fonctionnalites completes: lecteur audio, EQ 20 bandes Poweramp, DSP adaptatif IA,
monetisation 6.99EUR, scan fichiers locaux, responsive desktop/mobile.

## Role de l'IA dans NIDALUM
**L'IA ne genere PAS de musique.** Elle fait :
- Adaptive DSP - Ajustement EQ temps reel selon le genre (Sub-bass +10-12dB Electronic/Hip-Hop, +2dB Classical)
- Smart Playlists - Creation de playlists intelligentes depuis la bibliotheque
- Cover Generation - Generation/amelioration des covers d'albums
- Voice Control - Commande vocale (interface prete)

## Architecture
- **Frontend**: React.js, Tailwind CSS, Phosphor Icons, Lenis, Web Audio API
- **Backend**: FastAPI (Python) + httpx audio proxy
- **Database**: MongoDB
- **AI**: Emergent LLM Key (GPT-4o-mini)

## Design System (NE PAS MODIFIER)
- Cyan #00FFAA, Magenta #FF00FF, Background #0A0A0F
- Fonts: Orbitron (headings), Rajdhani (body)

## COMPLETED FEATURES

### Audio (Fixed Apr 8)
- Backend proxy /api/audio/stream/{track_id}, lazy Web Audio init, single track, skip, seek, volume

### AI Adaptive DSP (Improved Apr 8)
- 11 genre profiles with STRONG gains: Electronic(+10/+7), Hip-Hop(+12/+4), Rock(+7/+7), etc.
- 5 modes: Adaptive, Night, Clarity+, Immersive, OFF
- Safety limiter: DynamicsCompressor threshold=-2dB, ratio=20 (brick-wall, transparent)
- Smooth transitions via linearRampToValueAtTime (30-80ms)
- Stable eqGainsRef to prevent useEffect loops
- Visual: DSP badge on cover, waveform visualizer, status card with dB info

### Scan Fichiers Locaux (Fixed Apr 8)
- Two buttons: "SCANNER UN DOSSIER" (showDirectoryPicker + webkitdirectory fallback) + "CHOISIR DES FICHIERS"
- Built-in ID3v2 parser, LOCAL badge, blob URL playback
- "MES FICHIERS" tab with count

### Desktop Responsive
- Sidebar nav, 4-col grid, side-by-side player, centered modals

### Other: EQ 20-band, Lyrics, Favorites, Search, AI Playlist, Gapless, ReplayGain, Sleep Timer, Queue, Monetisation 6.99EUR

## API Endpoints
- GET /api/tracks, /api/tracks/{id}, /api/tracks/{id}/lyrics
- GET /api/audio/stream/{track_id}
- GET/POST/DELETE /api/favorites
- POST /api/ai/generate-playlist, /api/collector/search

## Next Action Items
- P1: Voice Control, AI Cover Generation
- P1: Component refactoring

## Backlog
- P2: Playlist management, Shuffle/repeat, Offline mode
