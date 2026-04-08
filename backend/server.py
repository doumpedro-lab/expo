from fastapi import FastAPI, APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============ MODELS ============

class Track(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    artist: str
    album: str
    duration: int  # in seconds
    cover_url: str
    audio_url: str
    lyrics: Optional[str] = None
    genre: str = "Unknown"

class Playlist(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    cover_url: str
    tracks: List[str] = []  # Track IDs
    is_ai_generated: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Favorite(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    track_id: str
    added_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AIPlaylistRequest(BaseModel):
    mood: str
    genres: List[str] = []
    description: Optional[str] = None

class CollectorRequest(BaseModel):
    query: str
    limit: int = 10

# ============ DEMO DATA ============

DEMO_TRACKS = [
    {
        "id": "track-1",
        "title": "Midnight Dreams",
        "artist": "Luna Wave",
        "album": "Nocturnal Vibes",
        "duration": 234,
        "cover_url": "https://images.unsplash.com/photo-1681548142708-3509ba857e6d?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        "lyrics": "[Verse 1]\nUnder the stars tonight\nWe dance in silver light\nMidnight dreams take flight\nEverything feels so right\n\n[Chorus]\nMidnight dreams, midnight dreams\nNothing is what it seems\nIn this world of midnight dreams",
        "genre": "Electronic"
    },
    {
        "id": "track-2",
        "title": "Urban Sunset",
        "artist": "City Pulse",
        "album": "Metropolitan",
        "duration": 198,
        "cover_url": "https://images.unsplash.com/photo-1620983626630-6b8a2ce4b9fe?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        "lyrics": "[Verse 1]\nNeon lights paint the sky\nAs the sun says goodbye\nUrban beats, city high\nWatch the world passing by\n\n[Chorus]\nUrban sunset, golden glow\nIn this city that we know\nUrban sunset, let it flow",
        "genre": "Hip-Hop"
    },
    {
        "id": "track-3",
        "title": "Ocean Breeze",
        "artist": "Coastal Sound",
        "album": "Seaside Stories",
        "duration": 267,
        "cover_url": "https://images.unsplash.com/photo-1615364900858-572bae44ea89?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        "lyrics": "[Verse 1]\nWaves crash upon the shore\nSalty air, I want more\nOcean breeze through my hair\nPeace and calm everywhere\n\n[Chorus]\nOcean breeze, carry me\nTo a place where I am free\nOcean breeze, set me free",
        "genre": "Jazz"
    },
    {
        "id": "track-4",
        "title": "Electric Heart",
        "artist": "Neon Pulse",
        "album": "Digital Love",
        "duration": 212,
        "cover_url": "https://images.unsplash.com/photo-1551873521-929040ff8bc4?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        "lyrics": "[Verse 1]\nCircuits running through my veins\nDigital love, electric chains\nIn this world of ones and zeros\nWe become our own heroes\n\n[Chorus]\nElectric heart, beating fast\nThis connection gonna last\nElectric heart, hold on tight",
        "genre": "Synthwave"
    },
    {
        "id": "track-5",
        "title": "Mountain High",
        "artist": "Peak Horizon",
        "album": "Alpine Dreams",
        "duration": 245,
        "cover_url": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
        "lyrics": "[Verse 1]\nClimbing up so high\nTouching clouds in the sky\nMountain peaks, endless view\nEverything feels brand new\n\n[Chorus]\nMountain high, reach the top\nNever gonna stop\nMountain high, feel alive",
        "genre": "Indie"
    },
    {
        "id": "track-6",
        "title": "Rainy Day Cafe",
        "artist": "Mellow Beans",
        "album": "Coffee Sessions",
        "duration": 189,
        "cover_url": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
        "lyrics": "[Verse 1]\nRaindrops on the window pane\nSipping coffee, feeling sane\nJazzy tunes fill the air\nMoments precious, moments rare\n\n[Chorus]\nRainy day cafe, cozy and warm\nShelter from the storm\nRainy day cafe, stay a while",
        "genre": "Lo-Fi"
    },
    {
        "id": "track-7",
        "title": "Starlight Express",
        "artist": "Cosmic Journey",
        "album": "Interstellar",
        "duration": 301,
        "cover_url": "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
        "lyrics": "[Verse 1]\nRiding through the galaxy\nStars light up for you and me\nCosmic dust and nebulas\nThis journey never ends for us\n\n[Chorus]\nStarlight express, take me away\nTo where the stars forever stay\nStarlight express, beyond the night",
        "genre": "Electronic"
    },
    {
        "id": "track-8",
        "title": "Summer Nights",
        "artist": "Beach Party",
        "album": "Endless Summer",
        "duration": 223,
        "cover_url": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
        "lyrics": "[Verse 1]\nBonfire burning bright\nDancing through the night\nSummer love so sweet\nSand beneath our feet\n\n[Chorus]\nSummer nights, memories made\nIn the warmth that never fades\nSummer nights, paradise",
        "genre": "Pop"
    },
    {
        "id": "track-9",
        "title": "Downtown Groove",
        "artist": "Funk Masters",
        "album": "City Funk",
        "duration": 256,
        "cover_url": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
        "lyrics": "[Verse 1]\nBass line dropping low\nFeel the funky flow\nDowntown where we groove\nGot nothing to prove\n\n[Chorus]\nDowntown groove, make you move\nFeel the rhythm, find your groove\nDowntown groove, all night long",
        "genre": "Funk"
    },
    {
        "id": "track-10",
        "title": "Quiet Moments",
        "artist": "Serenity",
        "album": "Inner Peace",
        "duration": 312,
        "cover_url": "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=400&h=400&fit=crop",
        "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
        "lyrics": "[Verse 1]\nIn the silence I find\nPeace of heart and mind\nQuiet moments pass\nSerenity at last\n\n[Chorus]\nQuiet moments, breathe in deep\nLet your worries fall asleep\nQuiet moments, just be still",
        "genre": "Ambient"
    }
]

DEMO_PLAYLISTS = [
    {
        "id": "playlist-1",
        "name": "Chill Vibes",
        "description": "Perfect for relaxing and unwinding",
        "cover_url": "https://images.unsplash.com/photo-1615364900858-572bae44ea89?w=400&h=400&fit=crop",
        "tracks": ["track-3", "track-6", "track-10"],
        "is_ai_generated": False
    },
    {
        "id": "playlist-2",
        "name": "Energy Boost",
        "description": "Get pumped with these energetic tracks",
        "cover_url": "https://images.unsplash.com/photo-1551873521-929040ff8bc4?w=400&h=400&fit=crop",
        "tracks": ["track-4", "track-9", "track-2"],
        "is_ai_generated": False
    },
    {
        "id": "playlist-3",
        "name": "Night Drive",
        "description": "Perfect soundtrack for late night drives",
        "cover_url": "https://images.unsplash.com/photo-1620983626630-6b8a2ce4b9fe?w=400&h=400&fit=crop",
        "tracks": ["track-1", "track-7", "track-4"],
        "is_ai_generated": False
    }
]

# ============ INITIALIZATION ============

async def seed_demo_data():
    """Seed database with demo tracks and playlists"""
    # Check if data already exists
    tracks_count = await db.tracks.count_documents({})
    if tracks_count == 0:
        for track in DEMO_TRACKS:
            await db.tracks.update_one(
                {"id": track["id"]},
                {"$set": track},
                upsert=True
            )
        logger.info(f"Seeded {len(DEMO_TRACKS)} demo tracks")
    
    playlists_count = await db.playlists.count_documents({})
    if playlists_count == 0:
        for playlist in DEMO_PLAYLISTS:
            playlist_doc = {**playlist, "created_at": datetime.now(timezone.utc).isoformat()}
            await db.playlists.update_one(
                {"id": playlist["id"]},
                {"$set": playlist_doc},
                upsert=True
            )
        logger.info(f"Seeded {len(DEMO_PLAYLISTS)} demo playlists")

@app.on_event("startup")
async def startup_event():
    await seed_demo_data()

# ============ ROUTES ============

@api_router.get("/")
async def root():
    return {"message": "Music Player API"}

# --- TRACKS ---

@api_router.get("/tracks", response_model=List[Track])
async def get_tracks():
    """Get all tracks in the library"""
    tracks = await db.tracks.find({}, {"_id": 0}).to_list(1000)
    return tracks

@api_router.get("/tracks/{track_id}")
async def get_track(track_id: str):
    """Get a specific track by ID"""
    track = await db.tracks.find_one({"id": track_id}, {"_id": 0})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    return track

@api_router.get("/tracks/{track_id}/lyrics")
async def get_track_lyrics(track_id: str):
    """Get lyrics for a specific track"""
    track = await db.tracks.find_one({"id": track_id}, {"_id": 0, "lyrics": 1, "title": 1, "artist": 1})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    return {
        "track_id": track_id,
        "title": track.get("title", "Unknown"),
        "artist": track.get("artist", "Unknown"),
        "lyrics": track.get("lyrics", "Lyrics not available for this track.")
    }

# --- PLAYLISTS ---

@api_router.get("/playlists")
async def get_playlists():
    """Get all playlists"""
    playlists = await db.playlists.find({}, {"_id": 0}).to_list(100)
    return playlists

@api_router.get("/playlists/{playlist_id}")
async def get_playlist(playlist_id: str):
    """Get a specific playlist with full track details"""
    playlist = await db.playlists.find_one({"id": playlist_id}, {"_id": 0})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    # Get full track details
    track_ids = playlist.get("tracks", [])
    tracks = await db.tracks.find({"id": {"$in": track_ids}}, {"_id": 0}).to_list(100)
    playlist["track_details"] = tracks
    
    return playlist

@api_router.post("/playlists")
async def create_playlist(name: str, description: str = ""):
    """Create a new playlist"""
    playlist_id = str(uuid.uuid4())
    playlist = {
        "id": playlist_id,
        "name": name,
        "description": description,
        "cover_url": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
        "tracks": [],
        "is_ai_generated": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.playlists.insert_one(playlist)
    playlist.pop("_id", None)
    return playlist

@api_router.post("/playlists/{playlist_id}/tracks/{track_id}")
async def add_track_to_playlist(playlist_id: str, track_id: str):
    """Add a track to a playlist"""
    result = await db.playlists.update_one(
        {"id": playlist_id},
        {"$addToSet": {"tracks": track_id}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Playlist not found")
    return {"message": "Track added to playlist"}

# --- FAVORITES ---

@api_router.get("/favorites")
async def get_favorites():
    """Get all favorited tracks with full details"""
    favorites = await db.favorites.find({}, {"_id": 0}).to_list(1000)
    track_ids = [f["track_id"] for f in favorites]
    tracks = await db.tracks.find({"id": {"$in": track_ids}}, {"_id": 0}).to_list(1000)
    return {
        "favorites": favorites,
        "tracks": tracks
    }

@api_router.post("/favorites/{track_id}")
async def add_favorite(track_id: str):
    """Add a track to favorites"""
    # Check if already favorited
    existing = await db.favorites.find_one({"track_id": track_id})
    if existing:
        return {"message": "Already in favorites", "is_favorite": True}
    
    favorite = {
        "id": str(uuid.uuid4()),
        "track_id": track_id,
        "added_at": datetime.now(timezone.utc).isoformat()
    }
    await db.favorites.insert_one(favorite)
    return {"message": "Added to favorites", "is_favorite": True}

@api_router.delete("/favorites/{track_id}")
async def remove_favorite(track_id: str):
    """Remove a track from favorites"""
    result = await db.favorites.delete_one({"track_id": track_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not in favorites")
    return {"message": "Removed from favorites", "is_favorite": False}

@api_router.get("/favorites/check/{track_id}")
async def check_favorite(track_id: str):
    """Check if a track is favorited"""
    existing = await db.favorites.find_one({"track_id": track_id})
    return {"is_favorite": existing is not None}

# --- AI PLAYLIST GENERATION ---

@api_router.post("/ai/generate-playlist")
async def generate_ai_playlist(request: AIPlaylistRequest):
    """Generate a playlist using AI based on mood and preferences"""
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="AI service not configured")
        
        # Get all available tracks
        all_tracks = await db.tracks.find({}, {"_id": 0}).to_list(100)
        track_info = "\n".join([
            f"- ID: {t['id']}, Title: {t['title']}, Artist: {t['artist']}, Genre: {t['genre']}"
            for t in all_tracks
        ])
        
        genres_text = ", ".join(request.genres) if request.genres else "any genre"
        
        prompt = f"""You are a music curator AI. Based on the user's mood and preferences, select the best tracks for a playlist.

User's mood: {request.mood}
Preferred genres: {genres_text}
Additional preferences: {request.description or 'None'}

Available tracks:
{track_info}

Please select 3-5 tracks that best match the mood and preferences. Return ONLY a JSON object with this exact format:
{{"playlist_name": "A creative name for this playlist", "description": "A short description", "track_ids": ["track-id-1", "track-id-2", ...]}}

Return ONLY the JSON, no other text."""

        chat = LlmChat(
            api_key=api_key,
            session_id=f"playlist-gen-{uuid.uuid4()}",
            system_message="You are a music curator AI that creates perfect playlists."
        ).with_model("openai", "gpt-4o-mini")
        
        response = await chat.send_message(UserMessage(text=prompt))
        
        # Parse AI response
        import json
        try:
            # Clean response - remove markdown code blocks if present
            clean_response = response.strip()
            if clean_response.startswith("```"):
                clean_response = clean_response.split("```")[1]
                if clean_response.startswith("json"):
                    clean_response = clean_response[4:]
            clean_response = clean_response.strip()
            
            ai_result = json.loads(clean_response)
        except json.JSONDecodeError:
            # Fallback: create a simple playlist
            ai_result = {
                "playlist_name": f"{request.mood.title()} Mix",
                "description": f"A playlist for your {request.mood} mood",
                "track_ids": [t["id"] for t in all_tracks[:4]]
            }
        
        # Create the playlist
        playlist_id = str(uuid.uuid4())
        playlist = {
            "id": playlist_id,
            "name": ai_result.get("playlist_name", f"{request.mood.title()} Mix"),
            "description": ai_result.get("description", f"AI-generated playlist for {request.mood} mood"),
            "cover_url": "https://images.pexels.com/photos/33864290/pexels-photo-33864290.jpeg?auto=compress&cs=tinysrgb&w=400&h=400&fit=crop",
            "tracks": ai_result.get("track_ids", []),
            "is_ai_generated": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        await db.playlists.insert_one({**playlist})
        
        # Get track details
        track_ids = playlist["tracks"]
        tracks = await db.tracks.find({"id": {"$in": track_ids}}, {"_id": 0}).to_list(100)
        playlist["track_details"] = tracks
        
        return playlist
        
    except Exception as e:
        logger.error(f"AI playlist generation error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate playlist: {str(e)}")

# --- AUDIO STREAMING PROXY (CORS fix) ---

@api_router.get("/audio/stream/{track_id}")
async def stream_audio(track_id: str, request: Request):
    """Stream audio through backend to avoid CORS issues with Web Audio API"""
    track = await db.tracks.find_one({"id": track_id}, {"_id": 0})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")

    audio_url = track.get("audio_url")
    if not audio_url:
        raise HTTPException(status_code=404, detail="No audio URL")

    # Forward Range header for seeking support
    proxy_headers = {}
    range_header = request.headers.get("range")
    if range_header:
        proxy_headers["Range"] = range_header

    client = httpx.AsyncClient(follow_redirects=True, timeout=30.0)
    try:
        upstream = await client.send(
            client.build_request("GET", audio_url, headers=proxy_headers),
            stream=True,
        )
    except Exception as e:
        await client.aclose()
        raise HTTPException(status_code=502, detail=f"Failed to fetch audio: {str(e)}")

    resp_headers = {
        "Content-Type": upstream.headers.get("Content-Type", "audio/mpeg"),
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=86400",
    }
    if "Content-Length" in upstream.headers:
        resp_headers["Content-Length"] = upstream.headers["Content-Length"]
    if "Content-Range" in upstream.headers:
        resp_headers["Content-Range"] = upstream.headers["Content-Range"]

    async def generate():
        try:
            async for chunk in upstream.aiter_bytes(chunk_size=65536):
                yield chunk
        finally:
            await upstream.aclose()
            await client.aclose()

    return StreamingResponse(
        generate(),
        status_code=upstream.status_code,
        headers=resp_headers,
    )

# --- COLLECTOR (Search/Discovery) ---

@api_router.post("/collector/search")
async def collector_search(request: CollectorRequest):
    """Search for tracks in the library"""
    query = request.query.lower()
    all_tracks = await db.tracks.find({}, {"_id": 0}).to_list(100)
    
    # Simple search matching
    results = []
    for track in all_tracks:
        if (query in track["title"].lower() or 
            query in track["artist"].lower() or 
            query in track["album"].lower() or
            query in track["genre"].lower()):
            results.append(track)
    
    return {
        "query": request.query,
        "results": results[:request.limit],
        "total": len(results)
    }

@api_router.get("/collector/discover")
async def collector_discover():
    """Discover tracks by genre"""
    all_tracks = await db.tracks.find({}, {"_id": 0}).to_list(100)
    
    # Group by genre
    genres = {}
    for track in all_tracks:
        genre = track.get("genre", "Unknown")
        if genre not in genres:
            genres[genre] = []
        genres[genre].append(track)
    
    return {
        "genres": genres,
        "total_tracks": len(all_tracks)
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
