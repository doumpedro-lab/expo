# NIDALUM - AI-Powered Music Player PRD

## App Name
**NIDALUM** (en majuscules partout)

## Original Problem Statement
Application de lecteur musical avec design neon cyberpunk (#00FFAA/#FF00FF/#0A0A0F).

## Architecture
- **Frontend**: React.js + Capacitor (Android wrapper)
- **Backend**: FastAPI (Python) + httpx audio proxy
- **Database**: MongoDB
- **Android**: Capacitor 6 → com.nidalum.app

## COMPLETED FEATURES
- Audio playback via backend proxy (CORS-safe)
- AI Adaptive DSP (11 genre profiles, limiter, smooth transitions)
- 20-band EQ Poweramp, Bass/Treble, Presets
- Scan fichiers locaux (ID3v2 parser, folder scan, file picker)
- Desktop responsive (sidebar nav, 4-col grid)
- Monetisation (6.99EUR, 30-day trial)
- Lyrics, Favorites, Search, AI Playlist, Gapless, ReplayGain, Sleep Timer, Queue
- Android project (Capacitor 6, icons, permissions, signing config)

## Android Build
- App ID: com.nidalum.app
- Config: /app/frontend/capacitor.config.json
- Guide: /app/frontend/ANDROID_BUILD_GUIDE.md
- Project: /app/frontend/android/

## Next Action Items
- P1: Voice Control, AI Cover Generation
- P1: Component refactoring

## Backlog
- P2: Playlist management, Shuffle/repeat, Offline mode
