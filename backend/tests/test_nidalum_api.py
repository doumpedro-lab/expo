"""
NIDALUM Music Player API Tests
Tests all backend endpoints including tracks, favorites, playlists, and search
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://player-overhaul.preview.emergentagent.com')

class TestTracksAPI:
    """Tests for /api/tracks endpoints"""
    
    def test_get_all_tracks(self):
        """GET /api/tracks - should return 10 demo tracks"""
        response = requests.get(f"{BASE_URL}/api/tracks")
        assert response.status_code == 200
        
        tracks = response.json()
        assert isinstance(tracks, list)
        assert len(tracks) == 10, f"Expected 10 tracks, got {len(tracks)}"
        
        # Verify track structure
        for track in tracks:
            assert "id" in track
            assert "title" in track
            assert "artist" in track
            assert "album" in track
            assert "duration" in track
            assert "cover_url" in track
            assert "audio_url" in track
            assert "genre" in track
            # Verify URLs are valid
            assert track["cover_url"].startswith("https://images.unsplash.com")
            assert track["audio_url"].startswith("https://www.soundhelix.com")
        print("✓ GET /api/tracks - 10 tracks with valid structure")
    
    def test_get_single_track(self):
        """GET /api/tracks/{id} - should return specific track"""
        response = requests.get(f"{BASE_URL}/api/tracks/track-1")
        assert response.status_code == 200
        
        track = response.json()
        assert track["id"] == "track-1"
        assert track["title"] == "Midnight Dreams"
        assert track["artist"] == "Luna Wave"
        print("✓ GET /api/tracks/track-1 - returns correct track")
    
    def test_get_track_not_found(self):
        """GET /api/tracks/{id} - should return 404 for non-existent track"""
        response = requests.get(f"{BASE_URL}/api/tracks/non-existent-track")
        assert response.status_code == 404
        print("✓ GET /api/tracks/non-existent - returns 404")


class TestLyricsAPI:
    """Tests for /api/tracks/{id}/lyrics endpoint"""
    
    def test_get_lyrics_track_1(self):
        """GET /api/tracks/track-1/lyrics - should return lyrics with sections"""
        response = requests.get(f"{BASE_URL}/api/tracks/track-1/lyrics")
        assert response.status_code == 200
        
        data = response.json()
        assert data["track_id"] == "track-1"
        assert data["title"] == "Midnight Dreams"
        assert data["artist"] == "Luna Wave"
        assert "[Verse 1]" in data["lyrics"]
        assert "[Chorus]" in data["lyrics"]
        print("✓ GET /api/tracks/track-1/lyrics - returns formatted lyrics")
    
    def test_get_lyrics_all_tracks(self):
        """Verify all 10 tracks have lyrics"""
        for i in range(1, 11):
            response = requests.get(f"{BASE_URL}/api/tracks/track-{i}/lyrics")
            assert response.status_code == 200
            data = response.json()
            assert "lyrics" in data
            assert len(data["lyrics"]) > 0
        print("✓ All 10 tracks have lyrics available")


class TestFavoritesAPI:
    """Tests for /api/favorites endpoints"""
    
    def test_get_favorites(self):
        """GET /api/favorites - should return favorites list"""
        response = requests.get(f"{BASE_URL}/api/favorites")
        assert response.status_code == 200
        
        data = response.json()
        assert "favorites" in data
        assert "tracks" in data
        assert isinstance(data["favorites"], list)
        assert isinstance(data["tracks"], list)
        print("✓ GET /api/favorites - returns favorites structure")
    
    def test_add_and_remove_favorite(self):
        """POST/DELETE /api/favorites/{track_id} - add and remove favorite"""
        # Add to favorites
        response = requests.post(f"{BASE_URL}/api/favorites/track-5")
        assert response.status_code == 200
        data = response.json()
        assert data["is_favorite"] == True
        print("✓ POST /api/favorites/track-5 - added to favorites")
        
        # Check if favorited
        response = requests.get(f"{BASE_URL}/api/favorites/check/track-5")
        assert response.status_code == 200
        assert response.json()["is_favorite"] == True
        print("✓ GET /api/favorites/check/track-5 - confirmed favorited")
        
        # Remove from favorites
        response = requests.delete(f"{BASE_URL}/api/favorites/track-5")
        assert response.status_code == 200
        assert response.json()["is_favorite"] == False
        print("✓ DELETE /api/favorites/track-5 - removed from favorites")
        
        # Verify removed
        response = requests.get(f"{BASE_URL}/api/favorites/check/track-5")
        assert response.status_code == 200
        assert response.json()["is_favorite"] == False
        print("✓ GET /api/favorites/check/track-5 - confirmed not favorited")
    
    def test_check_favorite_status(self):
        """GET /api/favorites/check/{track_id} - check favorite status"""
        response = requests.get(f"{BASE_URL}/api/favorites/check/track-10")
        assert response.status_code == 200
        data = response.json()
        assert "is_favorite" in data
        assert isinstance(data["is_favorite"], bool)
        print("✓ GET /api/favorites/check - returns boolean status")


class TestPlaylistsAPI:
    """Tests for /api/playlists endpoints"""
    
    def test_get_playlists(self):
        """GET /api/playlists - should return playlists"""
        response = requests.get(f"{BASE_URL}/api/playlists")
        assert response.status_code == 200
        
        playlists = response.json()
        assert isinstance(playlists, list)
        assert len(playlists) >= 3, "Should have at least 3 demo playlists"
        
        # Check demo playlists exist
        playlist_names = [p["name"] for p in playlists]
        assert "Chill Vibes" in playlist_names
        assert "Energy Boost" in playlist_names
        assert "Night Drive" in playlist_names
        print(f"✓ GET /api/playlists - returns {len(playlists)} playlists")
    
    def test_get_single_playlist(self):
        """GET /api/playlists/{id} - should return playlist with track details"""
        response = requests.get(f"{BASE_URL}/api/playlists/playlist-1")
        assert response.status_code == 200
        
        playlist = response.json()
        assert playlist["id"] == "playlist-1"
        assert playlist["name"] == "Chill Vibes"
        assert "tracks" in playlist
        assert "track_details" in playlist
        print("✓ GET /api/playlists/playlist-1 - returns playlist with track details")


class TestSearchAPI:
    """Tests for /api/collector/search endpoint"""
    
    def test_search_by_title(self):
        """POST /api/collector/search - search by track title"""
        response = requests.post(
            f"{BASE_URL}/api/collector/search",
            json={"query": "Midnight", "limit": 10}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert "results" in data
        assert "query" in data
        assert data["query"] == "Midnight"
        assert len(data["results"]) >= 1
        assert any(t["title"] == "Midnight Dreams" for t in data["results"])
        print("✓ POST /api/collector/search - finds 'Midnight Dreams'")
    
    def test_search_by_artist(self):
        """POST /api/collector/search - search by artist name"""
        response = requests.post(
            f"{BASE_URL}/api/collector/search",
            json={"query": "Luna Wave", "limit": 10}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert len(data["results"]) >= 1
        assert any(t["artist"] == "Luna Wave" for t in data["results"])
        print("✓ POST /api/collector/search - finds by artist")
    
    def test_search_by_genre(self):
        """POST /api/collector/search - search by genre"""
        response = requests.post(
            f"{BASE_URL}/api/collector/search",
            json={"query": "Electronic", "limit": 10}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert len(data["results"]) >= 1
        print(f"✓ POST /api/collector/search - finds {len(data['results'])} Electronic tracks")
    
    def test_search_no_results(self):
        """POST /api/collector/search - search with no matches"""
        response = requests.post(
            f"{BASE_URL}/api/collector/search",
            json={"query": "xyznonexistent123", "limit": 10}
        )
        assert response.status_code == 200
        
        data = response.json()
        assert data["results"] == []
        assert data["total"] == 0
        print("✓ POST /api/collector/search - returns empty for no matches")


class TestDiscoverAPI:
    """Tests for /api/collector/discover endpoint"""
    
    def test_discover_genres(self):
        """GET /api/collector/discover - should return tracks grouped by genre"""
        response = requests.get(f"{BASE_URL}/api/collector/discover")
        assert response.status_code == 200
        
        data = response.json()
        assert "genres" in data
        assert "total_tracks" in data
        assert data["total_tracks"] == 10
        
        # Check some expected genres
        genres = data["genres"]
        assert "Electronic" in genres
        assert "Pop" in genres
        print(f"✓ GET /api/collector/discover - returns {len(genres)} genres")


class TestAPIRoot:
    """Tests for API root endpoint"""
    
    def test_api_root(self):
        """GET /api/ - should return API info"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print("✓ GET /api/ - API root accessible")


class TestAudioStreamProxy:
    """Tests for /api/audio/stream/{track_id} endpoint - CORS fix for Web Audio API"""
    
    def test_audio_stream_returns_200(self):
        """GET /api/audio/stream/track-1 - should return 200 with audio/mpeg"""
        response = requests.get(f"{BASE_URL}/api/audio/stream/track-1", stream=True)
        assert response.status_code == 200
        assert response.headers.get("Content-Type") == "audio/mpeg"
        assert response.headers.get("Accept-Ranges") == "bytes"
        # Close the stream to avoid downloading full file
        response.close()
        print("✓ GET /api/audio/stream/track-1 - returns 200 with audio/mpeg")
    
    def test_audio_stream_range_request(self):
        """GET /api/audio/stream/track-1 with Range header - should return 206 Partial Content"""
        headers = {"Range": "bytes=0-1000"}
        response = requests.get(f"{BASE_URL}/api/audio/stream/track-1", headers=headers, stream=True)
        assert response.status_code == 206
        assert response.headers.get("Content-Type") == "audio/mpeg"
        assert "Content-Range" in response.headers
        content_range = response.headers.get("Content-Range")
        assert content_range.startswith("bytes 0-1000/")
        response.close()
        print("✓ GET /api/audio/stream/track-1 with Range - returns 206 Partial Content")
    
    def test_audio_stream_track_not_found(self):
        """GET /api/audio/stream/non-existent - should return 404"""
        response = requests.get(f"{BASE_URL}/api/audio/stream/non-existent-track")
        assert response.status_code == 404
        print("✓ GET /api/audio/stream/non-existent - returns 404")
    
    def test_audio_stream_multiple_tracks(self):
        """Verify audio proxy works for multiple tracks"""
        for track_id in ["track-1", "track-2", "track-3"]:
            response = requests.get(f"{BASE_URL}/api/audio/stream/{track_id}", stream=True)
            assert response.status_code == 200
            assert response.headers.get("Content-Type") == "audio/mpeg"
            response.close()
        print("✓ Audio proxy works for track-1, track-2, track-3")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
