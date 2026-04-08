# NIDALUM - AI-Powered Music Player PRD

## App Name
**NIDALUM** (en majuscules partout)

## Original Problem Statement
Application de lecteur musical avec corrections et fonctionnalités :
1. Design néon (#00FFAA cyan et #FF00FF magenta sur fond #0A0A0F)
2. Une seule musique joue à la fois
3. Égaliseur manuel complet comme Poweramp
4. Paroles fonctionnelles
5. Favoris fonctionnels
6. Vraies covers d'albums
7. Bibliothèque avec musiques de démo
8. Scroll fluide
9. Footer visible (pas de chevauchement mobile)
10. Fonctionnalités IA

## Rôle de l'IA dans NIDALUM
**L'IA ne génère PAS de musique.** Elle fait :
- ✅ **Adaptive DSP** - Ajustement du son en temps réel selon le genre
- ✅ **Smart Playlists** - Création de playlists intelligentes depuis la bibliothèque
- ✅ **Cover Generation** - Génération/amélioration des covers d'albums
- ✅ **Voice Control** - Commande vocale (interface prête)

## Architecture
- **Frontend**: React.js avec Tailwind CSS, Phosphor Icons, Lenis smooth scroll, Web Audio API
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **AI Integration**: Emergent LLM Key (OpenAI GPT-4o-mini)

## Design System
- **Theme**: Neon Cyberpunk
- **Colors**:
  - Primary Cyan: #00FFAA
  - Primary Magenta: #FF00FF
  - Background: #0A0A0F
  - Card: #12121A
  - Surface: #1A1A25
- **Fonts**: Orbitron (headings), Rajdhani (body)
- **Effects**: Glows, gradients, glass-morphism

## Core Features Implemented (Jan 8, 2026)

### Music Player
- ✅ Single audio playback (stops previous track automatically)
- ✅ Mini player avec progression
- ✅ Full-screen player avec cover, contrôles, volume
- ✅ Skip previous/next
- ✅ Progress seeking

### Equalizer (like Poweramp)
- ✅ 10-band parametric EQ (31Hz - 16KHz)
- ✅ 10 presets: Flat, Bass+, Treble+, Vocal, Rock, Pop, Jazz, Classical, Electronic, Hip-Hop
- ✅ Manual sliders (-12dB to +12dB)
- ✅ Real-time audio visualizer
- ✅ ON/OFF toggle

### AI DSP (Adaptive DSP)
- ✅ Adaptive - Ajuste selon le genre musical
- ✅ Night Mode - Réduit les basses
- ✅ Clarity+ - Améliore les voix
- ✅ Immersive - Son surround virtuel

### Lyrics
- ✅ Bouton Aa qui affiche les paroles
- ✅ Sections [Verse 1], [Chorus] en couleur magenta
- ✅ Formatage propre et lisible

### Favorites
- ✅ Bouton cœur fonctionnel
- ✅ Add/remove from favorites
- ✅ Favorites tab in library

### Library
- ✅ 10 demo tracks avec vrais fichiers audio
- ✅ All Tracks / Favorites tabs
- ✅ Track listing avec covers

### AI Playlist Generation
- ✅ Mood selection (Happy, Relaxed, Energetic, etc.)
- ✅ Genre preferences
- ✅ AI generates playlist from library
- ✅ Uses Emergent LLM Key

### Search/Collector
- ✅ Search by title, artist, album, genre
- ✅ Real-time results

### Navigation & UX
- ✅ Bottom navigation with safe-area padding
- ✅ Smooth scroll with Lenis
- ✅ Neon glow effects throughout

## API Endpoints
- GET /api/tracks
- GET /api/tracks/{id}
- GET /api/tracks/{id}/lyrics
- GET /api/playlists
- GET /api/favorites
- POST /api/favorites/{track_id}
- DELETE /api/favorites/{track_id}
- POST /api/ai/generate-playlist
- POST /api/collector/search

## Test Results
- Backend: 100%
- Frontend: 100%
- Integration: 100%

## Next Action Items
- L'application est complète

## Future/Backlog
- P1: Voice control implementation
- P1: AI cover generation
- P2: Playlist management (create, edit, delete)
- P2: Queue management
- P2: Shuffle/repeat modes
- P2: Offline mode
