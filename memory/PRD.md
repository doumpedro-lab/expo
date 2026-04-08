# Music Player App - PRD

## Original Problem Statement
Application de lecteur musical avec les bugs suivants à corriger :
1. Le pied de page se confond avec les boutons de navigation du téléphone
2. Plusieurs musiques jouent en même temps
3. Les boutons "Favoris" et "Paroles" ne fonctionnent pas
4. Les covers d'albums n'affichent que des couleurs bizarres
5. L'IA ne fonctionne pas (génération de playlists)
6. L'application est vide : aucune musique
7. Le scroll est trop violent
8. Le collecteur ne fonctionne pas

## Architecture
- **Frontend**: React.js avec Tailwind CSS, Phosphor Icons, Lenis smooth scroll
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **AI Integration**: Emergent LLM Key (OpenAI GPT-4o-mini)

## User Personas
- Music lovers who want a smooth mobile music experience
- Users who want AI-powered playlist recommendations
- Users who want to save favorites and view lyrics

## Core Requirements (Static)
- Mobile-first music player
- Real album artwork display
- Single audio playback (no overlapping tracks)
- Favorites management
- Lyrics display
- AI playlist generation based on mood
- Search/discovery functionality
- Smooth scrolling experience

## What's Been Implemented (Jan 8, 2026)
- ✅ Complete music player with 10 demo tracks
- ✅ Fixed bottom navigation with proper safe-area spacing
- ✅ Single audio playback (AudioContext provider)
- ✅ Working Favorites button (add/remove from favorites)
- ✅ Working Lyrics button (fetches and displays lyrics)
- ✅ Real album covers from Unsplash
- ✅ AI Playlist Generation (mood + genre selection)
- ✅ Search/Collector functionality
- ✅ Smooth scroll with Lenis library
- ✅ Mini player and full-screen player
- ✅ Library with All Tracks and Favorites tabs

## Tech Stack
- React 19
- FastAPI
- MongoDB (Motor async driver)
- Tailwind CSS
- @phosphor-icons/react
- @studio-freight/lenis
- emergentintegrations (AI)

## API Endpoints
- GET /api/tracks - All tracks
- GET /api/tracks/{id} - Single track
- GET /api/tracks/{id}/lyrics - Track lyrics
- GET /api/playlists - All playlists
- GET /api/favorites - User favorites
- POST /api/favorites/{track_id} - Add favorite
- DELETE /api/favorites/{track_id} - Remove favorite
- POST /api/ai/generate-playlist - AI playlist generation
- POST /api/collector/search - Search tracks

## Next Action Items
- None - All bugs fixed

## Future/Backlog (P1/P2)
- P1: Add playlist management (create, edit, delete)
- P1: Add queue management (up next)
- P2: Add shuffle and repeat modes
- P2: Add equalizer settings
- P2: Add offline mode support
- P2: Add social sharing
