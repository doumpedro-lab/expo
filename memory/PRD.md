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
- **IMPORTANT**: Ne PAS modifier le style visuel

## Core Features - ALL VERIFIED (Feb 8, 2026)

### Music Player
- Single audio playback (stops previous track automatically)
- Mini player avec progression
- Full-screen player avec cover, controles, volume
- Skip previous/next
- Progress seeking

### Equalizer (Poweramp style)
- 20-band parametric EQ (20Hz - 16KHz)
- 10 presets: Flat, Bass+, Treble+, Vocal, Rock, Pop, Jazz, Classical, Electronic, Hip-Hop, Acoustic, R&B, Deep Bass
- Manual sliders (-12dB to +12dB)
- Real-time audio visualizer
- ON/OFF toggle
- Separate Bass & Treble controls with quick presets

### AI DSP (Adaptive DSP)
- Adaptive - Ajuste selon le genre musical
- Night Mode - Reduit les basses
- Clarity+ - Ameliore les voix
- Immersive - Son surround virtuel

### Poweramp Audio Features
- Gapless Playback (lecture sans interruption)
- ReplayGain (normalisation du volume)
- Sleep Timer (15min, 30min, 45min, 1h, 1h30, 2h)
- Dynamic Queue (ajouter/retirer/vider)

### Monetisation
- Essai gratuit 30 jours (banniere sur home)
- Ecran d'achat: 6,99 EUR, acces a vie
- Bouton "DEBLOQUER NIDALUM"
- Liste des fonctionnalites premium
- Garantie 14 jours

### Lyrics
- Bouton Aa qui affiche les paroles
- Sections [Verse 1], [Chorus] en couleur magenta
- Formatage propre et lisible

### Favorites
- Bouton coeur fonctionnel
- Add/remove from favorites
- Favorites tab in library
- Persistent en MongoDB

### Library
- 10 demo tracks avec vrais fichiers audio (SoundHelix)
- All Tracks / Favorites tabs
- Track listing avec covers (Unsplash)

### AI Playlist Generation
- Mood selection (Happy, Relaxed, Energetic, etc.)
- Genre preferences
- AI generates playlist from library
- Uses Emergent LLM Key

### Search/Collector
- Search by title, artist, album, genre
- Real-time results

### Navigation & UX
- Bottom navigation with safe-area padding
- Smooth scroll with Lenis
- Neon glow effects throughout

## API Endpoints
- GET /api/tracks
- GET /api/tracks/{id}
- GET /api/tracks/{id}/lyrics
- GET /api/playlists
- GET /api/favorites
- POST /api/favorites/{track_id}
- DELETE /api/favorites/{track_id}
- GET /api/favorites/check/{track_id}
- POST /api/ai/generate-playlist
- POST /api/collector/search

## Test Results (Feb 8, 2026 - Iteration 5)
- Backend: 100% (16/16 tests)
- Frontend: 100%

## Next Action Items
- P1: Voice Control implementation (speech-to-text integration)
- P1: AI Cover Generation (image generation backend)
- P1: Component refactoring (App.js > 1900 lines)

## Future/Backlog
- P2: Playlist management (create, edit, delete)
- P2: Shuffle/repeat modes
- P2: Offline mode
