# NIDALUM - AI-Powered Music Player PRD

## App Name
**NIDALUM** (en majuscules partout)

## Original Problem Statement
Application de lecteur musical avec corrections et fonctionnalites :
1. Design neon (#00FFAA cyan et #FF00FF magenta sur fond #0A0A0F)
2. Une seule musique joue a la fois
3. Egaliseur manuel complet comme Poweramp (20 bandes)
4. Paroles fonctionnelles
5. Favoris fonctionnels
6. Vraies covers d'albums
7. Bibliotheque avec musiques de demo
8. Scroll fluide
9. Footer visible (pas de chevauchement mobile)
10. Fonctionnalites IA (ne genere PAS de musique)
11. Monetisation: essai 30 jours + achat 6,99 EUR a vie
12. Fonctionnalites Poweramp: Bass/Treble, Gapless, ReplayGain, Sleep Timer, Dynamic Queue

## Role de l'IA dans NIDALUM
**L'IA ne genere PAS de musique.** Elle fait :
- Adaptive DSP - Ajustement du son en temps reel selon le genre
- Smart Playlists - Creation de playlists intelligentes depuis la bibliotheque
- Cover Generation - Generation/amelioration des covers d'albums
- Voice Control - Commande vocale (interface prete)

## Architecture
- **Frontend**: React.js avec Tailwind CSS, Phosphor Icons, Lenis smooth scroll, Web Audio API
- **Backend**: FastAPI (Python) with httpx for audio proxying
- **Database**: MongoDB
- **AI Integration**: Emergent LLM Key (OpenAI GPT-4o-mini)

## Design System (NE PAS MODIFIER)
- **Theme**: Neon Cyberpunk
- **Colors**: Cyan #00FFAA, Magenta #FF00FF, Background #0A0A0F, Card #12121A, Surface #1A1A25
- **Fonts**: Orbitron (headings), Rajdhani (body)
- **Effects**: Glows, gradients, glass-morphism

## CRITICAL BUG FIX - Audio Playback (Apr 8, 2026)
**Problem**: Clicking Play did nothing, no sound.
**Root Cause**: SoundHelix MP3 files have NO CORS headers. When Web Audio API's `createMediaElementSource` routes audio through `AnalyserNode`, Chrome silently mutes cross-origin audio without CORS.
**Fix Applied**:
1. Backend: Added `/api/audio/stream/{track_id}` proxy endpoint using httpx streaming (same origin = no CORS)
2. Frontend: Restructured AudioProvider - `audio.play()` called FIRST within user gesture context, Web Audio API initialized LAZILY after playback starts
3. Supports HTTP Range requests for seeking (206 Partial Content)

## Core Features - ALL VERIFIED

### Audio Playback (FIXED Apr 8, 2026)
- Single audio playback (stops previous track automatically)
- Audio streamed through backend proxy (CORS-safe)
- Web Audio API initialized lazily after first play
- Mini player with progression
- Full-screen player with cover, controls, volume
- Skip previous/next, Progress seeking

### Equalizer (Poweramp style)
- 20-band parametric EQ (20Hz - 16KHz)
- 13 presets: Flat, Bass+, Treble+, Vocal, Rock, Pop, Jazz, Classical, Electronic, Hip-Hop, Acoustic, R&B, Deep Bass
- Manual sliders (-12dB to +12dB)
- Real-time audio visualizer, ON/OFF toggle
- Separate Bass & Treble controls with quick presets

### AI DSP, Lyrics, Favorites, Library, Search, Navigation, Monetisation
All working - see previous PRD sections

## API Endpoints
- GET /api/tracks
- GET /api/tracks/{id}
- GET /api/tracks/{id}/lyrics
- GET /api/audio/stream/{track_id} (NEW - audio proxy)
- GET /api/playlists
- GET /api/favorites
- POST /api/favorites/{track_id}
- DELETE /api/favorites/{track_id}
- GET /api/favorites/check/{track_id}
- POST /api/ai/generate-playlist
- POST /api/collector/search

## Test Results (Apr 8, 2026 - Iteration 6)
- Backend: 100% (20/20 tests)
- Frontend: 100%
- Audio playback: VERIFIED (pause icon visible, time counter advancing)

## Next Action Items
- P1: Voice Control implementation (speech-to-text)
- P1: AI Cover Generation (image generation backend)
- P1: Component refactoring (App.js > 1900 lines)

## Future/Backlog
- P2: Playlist management (create, edit, delete)
- P2: Shuffle/repeat modes
- P2: Offline mode
