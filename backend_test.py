#!/usr/bin/env python3
"""
NIDALUM Backend API Test Suite
Tests all backend endpoints for the NIDALUM music player application.
"""

import requests
import json
import sys
from datetime import datetime
from typing import Dict, Any, List

# Backend URL from frontend .env
BASE_URL = "https://sonic-nexus-2.preview.emergentagent.com/api"

class NIDALUMAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.session = requests.Session()
        self.test_results = []
        self.created_tracks = []
        self.created_playlists = []
        self.created_presets = []
        
    def log_test(self, test_name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        if response_data:
            result["response"] = response_data
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}")
        if details:
            print(f"    {details}")
        if not success and response_data:
            print(f"    Response: {response_data}")
        print()

    def test_health_endpoints(self):
        """Test health check and root endpoints"""
        print("=== TESTING HEALTH ENDPOINTS ===")
        
        # Test health endpoint
        try:
            response = self.session.get(f"{self.base_url}/health")
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "healthy" and "timestamp" in data:
                    self.log_test("Health Check", True, f"Status: {data['status']}")
                else:
                    self.log_test("Health Check", False, "Invalid response format", data)
            else:
                self.log_test("Health Check", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Health Check", False, f"Exception: {str(e)}")

        # Test root endpoint
        try:
            response = self.session.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                if "NIDALUM" in data.get("message", ""):
                    self.log_test("Root Endpoint", True, f"Message: {data['message']}")
                else:
                    self.log_test("Root Endpoint", False, "Missing NIDALUM in message", data)
            else:
                self.log_test("Root Endpoint", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Root Endpoint", False, f"Exception: {str(e)}")

    def test_tracks_crud(self):
        """Test tracks CRUD operations"""
        print("=== TESTING TRACKS CRUD ===")
        
        # Test create track
        track_data = {
            "title": "Bohemian Rhapsody",
            "artist": "Queen",
            "album": "A Night at the Opera",
            "duration": 355.0,
            "uri": "file:///music/queen/bohemian_rhapsody.mp3",
            "genre": "Rock",
            "year": 1975,
            "file_type": "mp3",
            "file_size": 8500000,
            "user_id": "test_user"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/tracks", json=track_data)
            if response.status_code == 200:
                track = response.json()
                if track.get("title") == track_data["title"] and "id" in track:
                    self.created_tracks.append(track["id"])
                    self.log_test("Create Track", True, f"Created track: {track['title']} (ID: {track['id']})")
                else:
                    self.log_test("Create Track", False, "Invalid response format", track)
            else:
                self.log_test("Create Track", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Create Track", False, f"Exception: {str(e)}")

        # Create another track for testing
        track_data2 = {
            "title": "Stairway to Heaven",
            "artist": "Led Zeppelin",
            "album": "Led Zeppelin IV",
            "duration": 482.0,
            "uri": "file:///music/led_zeppelin/stairway_to_heaven.mp3",
            "genre": "Rock",
            "year": 1971,
            "user_id": "test_user"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/tracks", json=track_data2)
            if response.status_code == 200:
                track = response.json()
                self.created_tracks.append(track["id"])
                self.log_test("Create Second Track", True, f"Created track: {track['title']}")
            else:
                self.log_test("Create Second Track", False, f"HTTP {response.status_code}")
        except Exception as e:
            self.log_test("Create Second Track", False, f"Exception: {str(e)}")

        # Test get all tracks
        try:
            response = self.session.get(f"{self.base_url}/tracks")
            if response.status_code == 200:
                tracks = response.json()
                if isinstance(tracks, list) and len(tracks) >= len(self.created_tracks):
                    self.log_test("Get All Tracks", True, f"Retrieved {len(tracks)} tracks")
                else:
                    self.log_test("Get All Tracks", False, f"Expected list with at least {len(self.created_tracks)} tracks", tracks)
            else:
                self.log_test("Get All Tracks", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get All Tracks", False, f"Exception: {str(e)}")

        # Test get specific track
        if self.created_tracks:
            track_id = self.created_tracks[0]
            try:
                response = self.session.get(f"{self.base_url}/tracks/{track_id}")
                if response.status_code == 200:
                    track = response.json()
                    if track.get("id") == track_id:
                        self.log_test("Get Specific Track", True, f"Retrieved track: {track['title']}")
                    else:
                        self.log_test("Get Specific Track", False, "Track ID mismatch", track)
                else:
                    self.log_test("Get Specific Track", False, f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test("Get Specific Track", False, f"Exception: {str(e)}")

        # Test update track
        if self.created_tracks:
            track_id = self.created_tracks[0]
            update_data = {"genre": "Progressive Rock", "year": 1975}
            try:
                response = self.session.put(f"{self.base_url}/tracks/{track_id}", json=update_data)
                if response.status_code == 200:
                    track = response.json()
                    if track.get("genre") == "Progressive Rock":
                        self.log_test("Update Track", True, f"Updated track genre to: {track['genre']}")
                    else:
                        self.log_test("Update Track", False, "Update not reflected", track)
                else:
                    self.log_test("Update Track", False, f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test("Update Track", False, f"Exception: {str(e)}")

        # Test toggle favorite
        if self.created_tracks:
            track_id = self.created_tracks[0]
            try:
                response = self.session.post(f"{self.base_url}/tracks/{track_id}/favorite")
                if response.status_code == 200:
                    result = response.json()
                    if "is_favorite" in result:
                        self.log_test("Toggle Favorite", True, f"Favorite status: {result['is_favorite']}")
                    else:
                        self.log_test("Toggle Favorite", False, "Missing is_favorite in response", result)
                else:
                    self.log_test("Toggle Favorite", False, f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test("Toggle Favorite", False, f"Exception: {str(e)}")

    def test_playlists_crud(self):
        """Test playlists CRUD operations"""
        print("=== TESTING PLAYLISTS CRUD ===")
        
        # Test create playlist
        playlist_data = {
            "name": "My Rock Classics",
            "description": "The best rock songs of all time",
            "user_id": "test_user"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/playlists", json=playlist_data)
            if response.status_code == 200:
                playlist = response.json()
                if playlist.get("name") == playlist_data["name"] and "id" in playlist:
                    self.created_playlists.append(playlist["id"])
                    self.log_test("Create Playlist", True, f"Created playlist: {playlist['name']} (ID: {playlist['id']})")
                else:
                    self.log_test("Create Playlist", False, "Invalid response format", playlist)
            else:
                self.log_test("Create Playlist", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Create Playlist", False, f"Exception: {str(e)}")

        # Test get all playlists
        try:
            response = self.session.get(f"{self.base_url}/playlists")
            if response.status_code == 200:
                playlists = response.json()
                if isinstance(playlists, list) and len(playlists) >= len(self.created_playlists):
                    self.log_test("Get All Playlists", True, f"Retrieved {len(playlists)} playlists")
                else:
                    self.log_test("Get All Playlists", False, f"Expected list with at least {len(self.created_playlists)} playlists", playlists)
            else:
                self.log_test("Get All Playlists", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get All Playlists", False, f"Exception: {str(e)}")

        # Test get specific playlist
        if self.created_playlists:
            playlist_id = self.created_playlists[0]
            try:
                response = self.session.get(f"{self.base_url}/playlists/{playlist_id}")
                if response.status_code == 200:
                    playlist = response.json()
                    if playlist.get("id") == playlist_id:
                        self.log_test("Get Specific Playlist", True, f"Retrieved playlist: {playlist['name']}")
                    else:
                        self.log_test("Get Specific Playlist", False, "Playlist ID mismatch", playlist)
                else:
                    self.log_test("Get Specific Playlist", False, f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test("Get Specific Playlist", False, f"Exception: {str(e)}")

        # Test update playlist
        if self.created_playlists:
            playlist_id = self.created_playlists[0]
            update_data = {"description": "Updated: The greatest rock anthems ever recorded"}
            try:
                response = self.session.put(f"{self.base_url}/playlists/{playlist_id}", json=update_data)
                if response.status_code == 200:
                    playlist = response.json()
                    if "Updated:" in playlist.get("description", ""):
                        self.log_test("Update Playlist", True, f"Updated description")
                    else:
                        self.log_test("Update Playlist", False, "Update not reflected", playlist)
                else:
                    self.log_test("Update Playlist", False, f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test("Update Playlist", False, f"Exception: {str(e)}")

        # Test add track to playlist
        if self.created_playlists and self.created_tracks:
            playlist_id = self.created_playlists[0]
            track_id = self.created_tracks[0]
            try:
                response = self.session.post(f"{self.base_url}/playlists/{playlist_id}/tracks/{track_id}")
                if response.status_code == 200:
                    result = response.json()
                    if "Track added" in result.get("message", ""):
                        self.log_test("Add Track to Playlist", True, "Track added successfully")
                    else:
                        self.log_test("Add Track to Playlist", False, "Unexpected response", result)
                else:
                    self.log_test("Add Track to Playlist", False, f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test("Add Track to Playlist", False, f"Exception: {str(e)}")

        # Test remove track from playlist
        if self.created_playlists and self.created_tracks:
            playlist_id = self.created_playlists[0]
            track_id = self.created_tracks[0]
            try:
                response = self.session.delete(f"{self.base_url}/playlists/{playlist_id}/tracks/{track_id}")
                if response.status_code == 200:
                    result = response.json()
                    if "Track removed" in result.get("message", ""):
                        self.log_test("Remove Track from Playlist", True, "Track removed successfully")
                    else:
                        self.log_test("Remove Track from Playlist", False, "Unexpected response", result)
                else:
                    self.log_test("Remove Track from Playlist", False, f"HTTP {response.status_code}", response.text)
            except Exception as e:
                self.log_test("Remove Track from Playlist", False, f"Exception: {str(e)}")

    def test_equalizer_presets(self):
        """Test equalizer presets functionality"""
        print("=== TESTING EQUALIZER PRESETS ===")
        
        # Test seed default presets
        try:
            response = self.session.post(f"{self.base_url}/seed/presets")
            if response.status_code == 200:
                result = response.json()
                message = result.get("message", "")
                if "default presets" in message:
                    self.log_test("Seed Default Presets", True, message)
                else:
                    self.log_test("Seed Default Presets", False, "Unexpected response", result)
            else:
                self.log_test("Seed Default Presets", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Seed Default Presets", False, f"Exception: {str(e)}")

        # Test get equalizer presets
        try:
            response = self.session.get(f"{self.base_url}/equalizer/presets")
            if response.status_code == 200:
                presets = response.json()
                if isinstance(presets, list) and len(presets) >= 10:
                    preset_names = [p.get("name") for p in presets]
                    expected_presets = ["Flat", "Bass Boost", "Rock", "Pop", "Jazz", "Classical", "Electronic", "Hip-Hop", "Vocal Boost", "Deep Bass"]
                    found_presets = [name for name in expected_presets if name in preset_names]
                    if len(found_presets) >= 8:  # Allow for some flexibility
                        self.log_test("Get Equalizer Presets", True, f"Found {len(presets)} presets including: {', '.join(found_presets[:5])}")
                    else:
                        self.log_test("Get Equalizer Presets", False, f"Missing expected presets. Found: {preset_names}")
                else:
                    self.log_test("Get Equalizer Presets", False, f"Expected at least 10 presets, got {len(presets) if isinstance(presets, list) else 'non-list'}", presets)
            else:
                self.log_test("Get Equalizer Presets", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get Equalizer Presets", False, f"Exception: {str(e)}")

        # Test create custom preset
        custom_preset = {
            "name": "My Custom EQ",
            "bands": [2, 1, 0, -1, -2, -1, 0, 1, 2, 3],
            "bass_boost": 25,
            "reverb": 15,
            "spatial_3d": 30,
            "user_id": "test_user"
        }
        
        try:
            response = self.session.post(f"{self.base_url}/equalizer/presets", json=custom_preset)
            if response.status_code == 200:
                preset = response.json()
                if preset.get("name") == custom_preset["name"] and "id" in preset:
                    self.created_presets.append(preset["id"])
                    self.log_test("Create Custom Preset", True, f"Created preset: {preset['name']} (ID: {preset['id']})")
                else:
                    self.log_test("Create Custom Preset", False, "Invalid response format", preset)
            else:
                self.log_test("Create Custom Preset", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Create Custom Preset", False, f"Exception: {str(e)}")

    def test_user_settings(self):
        """Test user settings functionality"""
        print("=== TESTING USER SETTINGS ===")
        
        user_id = "test_user"
        
        # Test get user settings (should create default if not exists)
        try:
            response = self.session.get(f"{self.base_url}/settings/{user_id}")
            if response.status_code == 200:
                settings = response.json()
                if settings.get("user_id") == user_id and "theme" in settings:
                    self.log_test("Get User Settings", True, f"Retrieved settings for user: {user_id}, theme: {settings['theme']}")
                else:
                    self.log_test("Get User Settings", False, "Invalid response format", settings)
            else:
                self.log_test("Get User Settings", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Get User Settings", False, f"Exception: {str(e)}")

        # Test update user settings
        update_data = {
            "theme": "light",
            "accent_color": "#FF6B6B",
            "volume": 0.7,
            "crossfade_duration": 2.5
        }
        
        try:
            response = self.session.put(f"{self.base_url}/settings/{user_id}", json=update_data)
            if response.status_code == 200:
                settings = response.json()
                if (settings.get("theme") == "light" and 
                    settings.get("accent_color") == "#FF6B6B" and
                    settings.get("volume") == 0.7):
                    self.log_test("Update User Settings", True, f"Updated settings: theme={settings['theme']}, color={settings['accent_color']}")
                else:
                    self.log_test("Update User Settings", False, "Updates not reflected", settings)
            else:
                self.log_test("Update User Settings", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("Update User Settings", False, f"Exception: {str(e)}")

    def test_ai_recommendations(self):
        """Test AI recommendations functionality"""
        print("=== TESTING AI RECOMMENDATIONS ===")
        
        # Test AI recommendations
        recommendation_request = {
            "user_id": "test_user",
            "mood": "chill",
            "activity": "studying",
            "num_tracks": 3
        }
        
        try:
            response = self.session.post(f"{self.base_url}/ai/recommendations", json=recommendation_request)
            if response.status_code == 200:
                result = response.json()
                if "recommendations" in result:
                    recommendations = result["recommendations"]
                    if isinstance(recommendations, list) and len(recommendations) > 0:
                        self.log_test("AI Recommendations", True, f"Generated {len(recommendations)} recommendations")
                    else:
                        self.log_test("AI Recommendations", False, "Empty or invalid recommendations", result)
                else:
                    self.log_test("AI Recommendations", False, "Missing recommendations in response", result)
            else:
                self.log_test("AI Recommendations", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("AI Recommendations", False, f"Exception: {str(e)}")

        # Test smart playlist creation
        try:
            response = self.session.post(f"{self.base_url}/ai/smart-playlist", json=recommendation_request)
            if response.status_code == 200:
                result = response.json()
                if "playlist" in result and "recommendations" in result:
                    playlist = result["playlist"]
                    if playlist.get("is_smart") and "id" in playlist:
                        self.created_playlists.append(playlist["id"])
                        self.log_test("AI Smart Playlist", True, f"Created smart playlist: {playlist['name']}")
                    else:
                        self.log_test("AI Smart Playlist", False, "Invalid playlist format", result)
                else:
                    self.log_test("AI Smart Playlist", False, "Missing playlist or recommendations", result)
            else:
                self.log_test("AI Smart Playlist", False, f"HTTP {response.status_code}", response.text)
        except Exception as e:
            self.log_test("AI Smart Playlist", False, f"Exception: {str(e)}")

    def cleanup_test_data(self):
        """Clean up created test data"""
        print("=== CLEANING UP TEST DATA ===")
        
        # Delete created tracks
        for track_id in self.created_tracks:
            try:
                response = self.session.delete(f"{self.base_url}/tracks/{track_id}")
                if response.status_code == 200:
                    self.log_test(f"Delete Track {track_id}", True, "Track deleted successfully")
                else:
                    self.log_test(f"Delete Track {track_id}", False, f"HTTP {response.status_code}")
            except Exception as e:
                self.log_test(f"Delete Track {track_id}", False, f"Exception: {str(e)}")

        # Delete created playlists
        for playlist_id in self.created_playlists:
            try:
                response = self.session.delete(f"{self.base_url}/playlists/{playlist_id}")
                if response.status_code == 200:
                    self.log_test(f"Delete Playlist {playlist_id}", True, "Playlist deleted successfully")
                else:
                    self.log_test(f"Delete Playlist {playlist_id}", False, f"HTTP {response.status_code}")
            except Exception as e:
                self.log_test(f"Delete Playlist {playlist_id}", False, f"Exception: {str(e)}")

        # Delete created custom presets (not default ones)
        for preset_id in self.created_presets:
            try:
                response = self.session.delete(f"{self.base_url}/equalizer/presets/{preset_id}")
                if response.status_code == 200:
                    self.log_test(f"Delete Preset {preset_id}", True, "Preset deleted successfully")
                else:
                    self.log_test(f"Delete Preset {preset_id}", False, f"HTTP {response.status_code}")
            except Exception as e:
                self.log_test(f"Delete Preset {preset_id}", False, f"Exception: {str(e)}")

    def run_all_tests(self):
        """Run all test suites"""
        print(f"🎵 NIDALUM Backend API Test Suite")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        self.test_health_endpoints()
        self.test_tracks_crud()
        self.test_playlists_crud()
        self.test_equalizer_presets()
        self.test_user_settings()
        self.test_ai_recommendations()
        self.cleanup_test_data()
        
        # Summary
        print("=" * 60)
        print("🎵 TEST SUMMARY")
        print("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = len([t for t in self.test_results if t["success"]])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests} ✅")
        print(f"Failed: {failed_tests} ❌")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            print("\n❌ FAILED TESTS:")
            for test in self.test_results:
                if not test["success"]:
                    print(f"  - {test['test']}: {test['details']}")
        
        return failed_tests == 0

if __name__ == "__main__":
    tester = NIDALUMAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)