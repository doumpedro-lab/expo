from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form, Depends
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
import base64
import bcrypt
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.llm.openai.image_generation import OpenAIImageGeneration

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

JWT_SECRET = os.environ.get('JWT_SECRET', 'nidalum-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 72

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'nidalum_db')]

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Create the main app
app = FastAPI(title="NIDALUM API", version="1.0.0")

# Mount static audio files
audio_dir = ROOT_DIR / 'audio'
if audio_dir.exists():
    app.mount("/api/audio", StaticFiles(directory=str(audio_dir)), name="audio")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============== MODELS ==============

class Track(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    artist: str = "Unknown Artist"
    album: str = "Unknown Album"
    duration: float = 0  # in seconds
    uri: str  # local URI or cloud URI
    artwork: Optional[str] = None  # base64 encoded
    genre: Optional[str] = None
    year: Optional[int] = None
    file_type: str = "mp3"
    file_size: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    play_count: int = 0
    last_played: Optional[datetime] = None
    is_favorite: bool = False
    user_id: Optional[str] = None

class TrackCreate(BaseModel):
    title: str
    artist: str = "Unknown Artist"
    album: str = "Unknown Album"
    duration: float = 0
    uri: str
    artwork: Optional[str] = None
    genre: Optional[str] = None
    year: Optional[int] = None
    file_type: str = "mp3"
    file_size: int = 0
    user_id: Optional[str] = None

class Playlist(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    artwork: Optional[str] = None
    tracks: List[str] = []  # track IDs
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_smart: bool = False  # AI-generated playlist
    user_id: Optional[str] = None

class PlaylistCreate(BaseModel):
    name: str
    description: Optional[str] = None
    artwork: Optional[str] = None
    tracks: List[str] = []
    user_id: Optional[str] = None

class PlaylistUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    artwork: Optional[str] = None
    tracks: Optional[List[str]] = None

class EqualizerPreset(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    bands: List[float]  # 10 bands: -12 to +12 dB
    bass_boost: float = 0  # 0 to 100
    reverb: float = 0  # 0 to 100
    spatial_3d: float = 0  # 0 to 100
    is_default: bool = False
    user_id: Optional[str] = None

class EqualizerPresetCreate(BaseModel):
    name: str
    bands: List[float]
    bass_boost: float = 0
    reverb: float = 0
    spatial_3d: float = 0
    user_id: Optional[str] = None

class UserSettings(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    theme: str = "dark"  # dark, light, custom
    accent_color: str = "#8B5CF6"  # Purple default
    background_animation: bool = True
    crossfade_duration: float = 3.0  # seconds
    gapless_playback: bool = True
    equalizer_preset_id: Optional[str] = None
    volume: float = 0.8
    repeat_mode: str = "off"  # off, one, all
    shuffle: bool = False
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class UserSettingsUpdate(BaseModel):
    theme: Optional[str] = None
    accent_color: Optional[str] = None
    background_animation: Optional[bool] = None
    crossfade_duration: Optional[float] = None
    gapless_playback: Optional[bool] = None
    equalizer_preset_id: Optional[str] = None
    volume: Optional[float] = None
    repeat_mode: Optional[str] = None
    shuffle: Optional[bool] = None

class ListeningHistory(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    track_id: str
    played_at: datetime = Field(default_factory=datetime.utcnow)
    play_duration: float = 0  # how long they listened

class AIRecommendationRequest(BaseModel):
    user_id: str
    mood: Optional[str] = None
    activity: Optional[str] = None
    num_tracks: int = 10

# ============== AUTH MODELS ==============

class UserRegister(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class LyricsRequest(BaseModel):
    title: str
    artist: str
    genre: Optional[str] = None
    mood: Optional[str] = None

class CoverRequest(BaseModel):
    title: str
    artist: str
    genre: Optional[str] = None
    mood: Optional[str] = None

class ForgotPasswordRequest(BaseModel):
    email: str

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

# ============== AUTH HELPERS ==============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS),
        'iat': datetime.utcnow(),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expiré")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token invalide")

# ============== AUTH ROUTES ==============

@api_router.post("/auth/register")
async def register(data: UserRegister):
    # Check if email already exists
    existing = await db.users.find_one({"email": data.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "name": data.name,
        "email": data.email.lower(),
        "password": hash_password(data.password),
        "created_at": datetime.utcnow(),
        "is_google": False,
    }
    await db.users.insert_one(user)
    
    token = create_token(user_id, data.email.lower())
    return {
        "token": token,
        "user": {"id": user_id, "name": data.name, "email": data.email.lower()}
    }

@api_router.post("/auth/login")
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user:
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    
    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    
    token = create_token(user["id"], user["email"])
    return {
        "token": token,
        "user": {"id": user["id"], "name": user["name"], "email": user["email"]}
    }

@api_router.post("/auth/forgot-password")
async def forgot_password(data: ForgotPasswordRequest):
    user = await db.users.find_one({"email": data.email.lower()})
    if not user:
        # Don't reveal if email exists
        return {"message": "Si cet email existe, un lien de réinitialisation a été envoyé"}
    
    # Generate reset token
    reset_token = str(uuid.uuid4())
    await db.password_resets.insert_one({
        "token": reset_token,
        "email": data.email.lower(),
        "created_at": datetime.utcnow(),
        "expires_at": datetime.utcnow() + timedelta(hours=1),
    })
    
    # In production, send email here
    logger.info(f"Password reset token for {data.email}: {reset_token}")
    return {"message": "Si cet email existe, un lien de réinitialisation a été envoyé", "reset_token": reset_token}

@api_router.post("/auth/reset-password")
async def reset_password(data: ResetPasswordRequest):
    reset = await db.password_resets.find_one({
        "token": data.token,
        "expires_at": {"$gt": datetime.utcnow()}
    })
    if not reset:
        raise HTTPException(status_code=400, detail="Token invalide ou expiré")
    
    await db.users.update_one(
        {"email": reset["email"]},
        {"$set": {"password": hash_password(data.new_password)}}
    )
    await db.password_resets.delete_one({"token": data.token})
    return {"message": "Mot de passe réinitialisé avec succès"}

@api_router.post("/auth/google")
async def google_auth(data: dict):
    """Google Sign-In - creates or retrieves user from Google token info"""
    email = data.get("email", "").lower()
    name = data.get("name", "Utilisateur Google")
    google_id = data.get("google_id", "")
    
    if not email:
        raise HTTPException(status_code=400, detail="Email requis")
    
    user = await db.users.find_one({"email": email})
    if not user:
        user_id = str(uuid.uuid4())
        user = {
            "id": user_id,
            "name": name,
            "email": email,
            "password": hash_password(str(uuid.uuid4())),  # random password for Google users
            "created_at": datetime.utcnow(),
            "is_google": True,
            "google_id": google_id,
        }
        await db.users.insert_one(user)
    
    token = create_token(user["id"], email)
    return {
        "token": token,
        "user": {"id": user["id"], "name": user["name"], "email": user["email"]}
    }

@api_router.get("/auth/me")
async def get_current_user(token: str):
    payload = decode_token(token)
    user = await db.users.find_one({"id": payload["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    return {"id": user["id"], "name": user["name"], "email": user["email"]}

# ============== ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "Welcome to NIDALUM API", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# ---------- TRACKS ----------

@api_router.post("/tracks", response_model=Track)
async def create_track(track: TrackCreate):
    track_dict = track.dict()
    track_obj = Track(**track_dict)
    await db.tracks.insert_one(track_obj.dict())
    return track_obj

@api_router.get("/tracks", response_model=List[Track])
async def get_tracks(user_id: Optional[str] = None, limit: int = 100, skip: int = 0):
    query = {}
    if user_id:
        query["user_id"] = user_id
    tracks = await db.tracks.find(query).skip(skip).limit(limit).to_list(limit)
    return [Track(**track) for track in tracks]

@api_router.get("/tracks/{track_id}", response_model=Track)
async def get_track(track_id: str):
    track = await db.tracks.find_one({"id": track_id})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    return Track(**track)

@api_router.put("/tracks/{track_id}", response_model=Track)
async def update_track(track_id: str, updates: Dict[str, Any]):
    result = await db.tracks.update_one({"id": track_id}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Track not found")
    track = await db.tracks.find_one({"id": track_id})
    return Track(**track)

@api_router.delete("/tracks/{track_id}")
async def delete_track(track_id: str):
    result = await db.tracks.delete_one({"id": track_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Track not found")
    return {"message": "Track deleted successfully"}

@api_router.post("/tracks/{track_id}/play")
async def record_play(track_id: str, user_id: str, duration: float = 0):
    # Update track play count
    await db.tracks.update_one(
        {"id": track_id},
        {"$inc": {"play_count": 1}, "$set": {"last_played": datetime.utcnow()}}
    )
    # Record listening history
    history = ListeningHistory(user_id=user_id, track_id=track_id, play_duration=duration)
    await db.listening_history.insert_one(history.dict())
    return {"message": "Play recorded"}

@api_router.post("/tracks/{track_id}/favorite")
async def toggle_favorite(track_id: str):
    track = await db.tracks.find_one({"id": track_id})
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    new_status = not track.get("is_favorite", False)
    await db.tracks.update_one({"id": track_id}, {"$set": {"is_favorite": new_status}})
    return {"is_favorite": new_status}

# ---------- PLAYLISTS ----------

@api_router.post("/playlists", response_model=Playlist)
async def create_playlist(playlist: PlaylistCreate):
    playlist_dict = playlist.dict()
    playlist_obj = Playlist(**playlist_dict)
    await db.playlists.insert_one(playlist_obj.dict())
    return playlist_obj

@api_router.get("/playlists", response_model=List[Playlist])
async def get_playlists(user_id: Optional[str] = None):
    query = {}
    if user_id:
        query["user_id"] = user_id
    playlists = await db.playlists.find(query).to_list(100)
    return [Playlist(**playlist) for playlist in playlists]

@api_router.get("/playlists/{playlist_id}", response_model=Playlist)
async def get_playlist(playlist_id: str):
    playlist = await db.playlists.find_one({"id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    return Playlist(**playlist)

@api_router.put("/playlists/{playlist_id}", response_model=Playlist)
async def update_playlist(playlist_id: str, updates: PlaylistUpdate):
    update_dict = {k: v for k, v in updates.dict().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    result = await db.playlists.update_one({"id": playlist_id}, {"$set": update_dict})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Playlist not found")
    playlist = await db.playlists.find_one({"id": playlist_id})
    return Playlist(**playlist)

@api_router.delete("/playlists/{playlist_id}")
async def delete_playlist(playlist_id: str):
    result = await db.playlists.delete_one({"id": playlist_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Playlist not found")
    return {"message": "Playlist deleted successfully"}

@api_router.post("/playlists/{playlist_id}/tracks/{track_id}")
async def add_track_to_playlist(playlist_id: str, track_id: str):
    result = await db.playlists.update_one(
        {"id": playlist_id},
        {"$addToSet": {"tracks": track_id}, "$set": {"updated_at": datetime.utcnow()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Playlist not found")
    return {"message": "Track added to playlist"}

@api_router.delete("/playlists/{playlist_id}/tracks/{track_id}")
async def remove_track_from_playlist(playlist_id: str, track_id: str):
    result = await db.playlists.update_one(
        {"id": playlist_id},
        {"$pull": {"tracks": track_id}, "$set": {"updated_at": datetime.utcnow()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Playlist not found")
    return {"message": "Track removed from playlist"}

# ---------- EQUALIZER PRESETS ----------

@api_router.post("/equalizer/presets", response_model=EqualizerPreset)
async def create_equalizer_preset(preset: EqualizerPresetCreate):
    preset_dict = preset.dict()
    preset_obj = EqualizerPreset(**preset_dict)
    await db.equalizer_presets.insert_one(preset_obj.dict())
    return preset_obj

@api_router.get("/equalizer/presets", response_model=List[EqualizerPreset])
async def get_equalizer_presets(user_id: Optional[str] = None):
    query = {"$or": [{"is_default": True}]}
    if user_id:
        query["$or"].append({"user_id": user_id})
    presets = await db.equalizer_presets.find(query).to_list(100)
    return [EqualizerPreset(**preset) for preset in presets]

@api_router.delete("/equalizer/presets/{preset_id}")
async def delete_equalizer_preset(preset_id: str):
    result = await db.equalizer_presets.delete_one({"id": preset_id, "is_default": False})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Preset not found or is a default preset")
    return {"message": "Preset deleted successfully"}

# ---------- USER SETTINGS ----------

@api_router.get("/settings/{user_id}", response_model=UserSettings)
async def get_user_settings(user_id: str):
    settings = await db.user_settings.find_one({"user_id": user_id})
    if not settings:
        # Create default settings
        default_settings = UserSettings(user_id=user_id)
        await db.user_settings.insert_one(default_settings.dict())
        return default_settings
    return UserSettings(**settings)

@api_router.put("/settings/{user_id}", response_model=UserSettings)
async def update_user_settings(user_id: str, updates: UserSettingsUpdate):
    update_dict = {k: v for k, v in updates.dict().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    await db.user_settings.update_one(
        {"user_id": user_id},
        {"$set": update_dict},
        upsert=True
    )
    settings = await db.user_settings.find_one({"user_id": user_id})
    return UserSettings(**settings)

# ---------- AI RECOMMENDATIONS ----------

@api_router.post("/ai/recommendations")
async def get_ai_recommendations(request: AIRecommendationRequest):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="AI features not configured")

    # The REAL library tracks available in NIDALUM
    library_tracks = [
        {"title": "Neon Dreams", "artist": "Synthwave Collective", "genre": "Synthwave", "mood": "energetic", "id": "demo_1"},
        {"title": "Digital Rain", "artist": "Cyber Protocol", "genre": "Electronic", "mood": "focus", "id": "demo_2"},
        {"title": "Stellar Voyage", "artist": "Cosmos Audio", "genre": "Space Ambient", "mood": "relaxed", "id": "demo_3"},
        {"title": "Bass Reactor", "artist": "SubFreq", "genre": "Drum & Bass", "mood": "energetic", "id": "demo_4"},
        {"title": "Sunset Memories", "artist": "ChillMaster", "genre": "Chillwave", "mood": "nostalgic", "id": "demo_5"},
        {"title": "Pulse Width", "artist": "Analog Dreams", "genre": "Electronic", "mood": "focus", "id": "demo_6"},
        {"title": "Northern Lights", "artist": "Aurora Borealis", "genre": "Ambient", "mood": "chill", "id": "demo_7"},
        {"title": "Chrome Future", "artist": "RetroWave", "genre": "Synthwave", "mood": "energetic", "id": "demo_8"},
        {"title": "Ocean Floor", "artist": "Deep Blue", "genre": "Ambient", "mood": "relaxed", "id": "demo_9"},
        {"title": "Electric Soul", "artist": "Neon Vibe", "genre": "Electronic", "mood": "happy", "id": "demo_10"},
        {"title": "Gravity Wave", "artist": "Quantum Beat", "genre": "Drum & Bass", "mood": "energetic", "id": "demo_11"},
        {"title": "Midnight Drive", "artist": "SynthCity", "genre": "Synthwave", "mood": "nostalgic", "id": "demo_12"},
    ]

    library_str = "\n".join([f'- "{t["title"]}" by {t["artist"]} (genre: {t["genre"]}, mood: {t["mood"]})' for t in library_tracks])

    mood_context = f"Current mood: {request.mood}" if request.mood else ""
    activity_context = f"Activity/request: {request.activity}" if request.activity else ""

    prompt = f"""You are the NIDALUM playlist AI. The user wants a smart playlist.

{mood_context}
{activity_context}

HERE IS THE USER'S COMPLETE MUSIC LIBRARY (you MUST only pick from these tracks):
{library_str}

Select {min(request.num_tracks, len(library_tracks))} tracks from the library above that best match the user's mood/request.
Order them to create a great listening flow.

Respond ONLY in this exact JSON format:
{{
  "recommendations": [
    {{
      "title": "EXACT track title from library",
      "artist": "EXACT artist from library",
      "genre": "Genre",
      "reason": "Short reason in French why this track fits"
    }}
  ],
  "playlist_name": "Creative playlist name in French",
  "description": "Short description in French"
}}

CRITICAL: Use ONLY tracks from the library list above. Do NOT invent tracks."""

    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"nidalum-ai-{request.user_id}",
            system_message="You are a music recommendation AI for NIDALUM. You MUST ONLY recommend tracks from the user's actual library. Never invent tracks."
        ).with_model("openai", "gpt-4.1-nano")

        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)

        import json
        try:
            response_text = response.strip()
            if response_text.startswith("```json"):
                response_text = response_text[7:]
            if response_text.startswith("```"):
                response_text = response_text[3:]
            if response_text.endswith("```"):
                response_text = response_text[:-3]
            recommendations = json.loads(response_text.strip())
            return recommendations
        except json.JSONDecodeError:
            return {"recommendations": [], "raw_response": response, "error": "Failed to parse AI response"}

    except Exception as e:
        logger.error(f"AI recommendation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")

@api_router.post("/ai/lyrics")
async def generate_lyrics(request: LyricsRequest):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="AI features not configured")

    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"nidalum-lyrics-{request.title[:20]}",
            system_message="You are a lyrics expert with encyclopedic knowledge of song lyrics across all genres and eras. Your job is to recall the REAL, OFFICIAL lyrics of songs. If you know the real lyrics, provide them exactly. If you do not know the exact lyrics, say so honestly with a short message and provide your best approximation clearly marked as approximate."
        ).with_model("openai", "gpt-4.1-nano")

        prompt = f"""Find and return the REAL official lyrics for the song "{request.title}" by {request.artist}.

IMPORTANT RULES:
- Return the ACTUAL lyrics of this real song if it exists
- Use correct section markers: [Verse 1], [Chorus], [Verse 2], [Bridge], [Outro]
- If you know the song, write the real lyrics as accurately as possible
- If the song does not exist or you cannot recall the lyrics, write "[Info] Paroles officielles non trouvees pour ce titre." on the first line, then write original lyrics inspired by the genre "{request.genre or 'Electronic'}" and mood "{request.mood or 'energetic'}"
- Write ONLY the lyrics text, no explanations"""

        response = await chat.send_message(UserMessage(text=prompt))

        lines = response.strip().split('\n')
        lyrics_data = []
        time_offset = 0
        for line in lines:
            stripped = line.strip()
            if stripped:
                is_section = stripped.startswith('[') and stripped.endswith(']')
                lyrics_data.append({
                    "time": time_offset,
                    "text": stripped,
                    "is_section": is_section,
                })
                time_offset += 3 if is_section else 5

        return {"lyrics": lyrics_data, "title": request.title, "artist": request.artist, "source": "ai_lyrics_search"}
    except Exception as e:
        logger.error(f"Lyrics generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")


@api_router.post("/ai/cover")
async def generate_cover(request: CoverRequest):
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="AI features not configured")

    try:
        image_gen = OpenAIImageGeneration(api_key=EMERGENT_LLM_KEY)

        genre_style = {
            'Synthwave': 'neon retro futuristic cityscape, 80s aesthetic, purple and cyan lights',
            'Electronic': 'abstract digital art, glowing particles, dark background with electric blue accents',
            'Ambient': 'ethereal landscape, soft gradients, misty mountains, dreamy atmosphere',
            'Drum & Bass': 'urban graffiti art, aggressive geometry, red and orange energy',
            'Space Ambient': 'deep space nebula, stars, cosmic colors, dark purple and blue',
            'Chillwave': 'sunset beach, pastel colors, vaporwave aesthetic, palm trees',
        }.get(request.genre or '', 'abstract music visualization, vibrant colors, dark background')

        prompt = f"Professional album cover artwork. Style: {genre_style}. For a {request.mood or 'energetic'} {request.genre or 'electronic'} track called '{request.title}' by {request.artist}. High quality digital art, square format, no text, no letters, no words."

        images = await image_gen.generate_images(
            prompt=prompt,
            model="gpt-image-1",
            number_of_images=1
        )

        if images and len(images) > 0:
            image_base64 = base64.b64encode(images[0]).decode('utf-8')
            return {"image_base64": image_base64, "title": request.title}
        else:
            raise HTTPException(status_code=500, detail="No image generated")
    except Exception as e:
        logger.error(f"Cover generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)}")


@api_router.post("/ai/smart-playlist")
async def create_smart_playlist(request: AIRecommendationRequest):
    recommendations = await get_ai_recommendations(request)
    
    if "recommendations" in recommendations and recommendations["recommendations"]:
        # Create the playlist
        playlist = Playlist(
            name=recommendations.get("playlist_name", f"AI Mix - {datetime.now().strftime('%B %d')}"),
            description=recommendations.get("description", "AI-generated playlist based on your taste"),
            is_smart=True,
            user_id=request.user_id
        )
        await db.playlists.insert_one(playlist.dict())
        
        return {
            "playlist": playlist.dict(),
            "recommendations": recommendations["recommendations"]
        }
    
    raise HTTPException(status_code=500, detail="Failed to generate smart playlist")

# ---------- SEED DEFAULT PRESETS ----------

@api_router.post("/seed/presets")
async def seed_default_presets():
    """Seed default equalizer presets"""
    default_presets = [
        {
            "name": "Flat",
            "bands": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            "bass_boost": 0,
            "reverb": 0,
            "spatial_3d": 0,
            "is_default": True
        },
        {
            "name": "Bass Boost",
            "bands": [6, 5, 4, 2, 0, 0, 0, 0, 0, 0],
            "bass_boost": 50,
            "reverb": 0,
            "spatial_3d": 0,
            "is_default": True
        },
        {
            "name": "Rock",
            "bands": [4, 3, 0, -2, -3, -2, 0, 2, 3, 4],
            "bass_boost": 20,
            "reverb": 15,
            "spatial_3d": 10,
            "is_default": True
        },
        {
            "name": "Pop",
            "bands": [-1, 0, 2, 4, 4, 3, 1, 0, -1, -2],
            "bass_boost": 10,
            "reverb": 20,
            "spatial_3d": 30,
            "is_default": True
        },
        {
            "name": "Jazz",
            "bands": [2, 0, 0, 2, 4, 4, 2, 0, 2, 3],
            "bass_boost": 0,
            "reverb": 30,
            "spatial_3d": 40,
            "is_default": True
        },
        {
            "name": "Classical",
            "bands": [0, 0, 0, 0, 0, 0, -2, -3, -3, -4],
            "bass_boost": 0,
            "reverb": 50,
            "spatial_3d": 50,
            "is_default": True
        },
        {
            "name": "Electronic",
            "bands": [5, 4, 2, 0, -2, -2, 0, 2, 4, 5],
            "bass_boost": 60,
            "reverb": 10,
            "spatial_3d": 70,
            "is_default": True
        },
        {
            "name": "Hip-Hop",
            "bands": [5, 4, 2, 0, -1, -1, 1, 2, 3, 3],
            "bass_boost": 70,
            "reverb": 5,
            "spatial_3d": 20,
            "is_default": True
        },
        {
            "name": "Vocal Boost",
            "bands": [-2, -1, 0, 3, 5, 5, 3, 0, -1, -2],
            "bass_boost": 0,
            "reverb": 25,
            "spatial_3d": 15,
            "is_default": True
        },
        {
            "name": "Deep Bass",
            "bands": [8, 6, 4, 2, 0, 0, 0, 0, 0, 0],
            "bass_boost": 100,
            "reverb": 0,
            "spatial_3d": 0,
            "is_default": True
        }
    ]
    
    # Check if presets already exist
    existing = await db.equalizer_presets.count_documents({"is_default": True})
    if existing > 0:
        return {"message": f"{existing} default presets already exist"}
    
    for preset_data in default_presets:
        preset = EqualizerPreset(**preset_data)
        await db.equalizer_presets.insert_one(preset.dict())
    
    return {"message": f"Created {len(default_presets)} default presets"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
