import requests
import sys
import json
from datetime import datetime

class MusicPlayerAPITester:
    def __init__(self, base_url="https://player-overhaul.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_size": len(response.text) if response.text else 0
            }
            
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                
                # Try to parse response for additional validation
                try:
                    response_data = response.json()
                    if isinstance(response_data, list):
                        result["response_count"] = len(response_data)
                        print(f"   Response contains {len(response_data)} items")
                    elif isinstance(response_data, dict):
                        if "tracks" in response_data:
                            result["tracks_count"] = len(response_data["tracks"])
                        if "results" in response_data:
                            result["results_count"] = len(response_data["results"])
                except:
                    pass
                    
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    result["error_detail"] = error_data.get("detail", "Unknown error")
                    print(f"   Error: {result['error_detail']}")
                except:
                    result["error_detail"] = response.text[:200]

            self.test_results.append(result)
            return success, response.json() if success and response.text else {}

        except requests.exceptions.RequestException as e:
            print(f"❌ Failed - Network Error: {str(e)}")
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "error_detail": str(e)
            }
            self.test_results.append(result)
            return False, {}

    def test_basic_endpoints(self):
        """Test basic API endpoints"""
        print("\n🎵 Testing Basic Endpoints...")
        
        # Test root endpoint
        self.run_test("API Root", "GET", "", 200)
        
        # Test tracks endpoint
        success, tracks_data = self.run_test("Get All Tracks", "GET", "tracks", 200)
        if success and isinstance(tracks_data, list):
            print(f"   Found {len(tracks_data)} tracks in library")
            return tracks_data
        return []

    def test_track_operations(self, tracks):
        """Test track-related operations"""
        print("\n🎵 Testing Track Operations...")
        
        if not tracks:
            print("❌ No tracks available for testing")
            return None
            
        # Test getting a specific track
        test_track = tracks[0]
        track_id = test_track.get("id")
        
        success, track_data = self.run_test(
            f"Get Track {track_id}", 
            "GET", 
            f"tracks/{track_id}", 
            200
        )
        
        # Test track lyrics
        self.run_test(
            f"Get Track Lyrics", 
            "GET", 
            f"tracks/{track_id}/lyrics", 
            200
        )
        
        return track_id

    def test_playlist_operations(self):
        """Test playlist operations"""
        print("\n🎵 Testing Playlist Operations...")
        
        # Get all playlists
        success, playlists_data = self.run_test("Get All Playlists", "GET", "playlists", 200)
        
        if success and playlists_data:
            # Test getting a specific playlist
            test_playlist = playlists_data[0]
            playlist_id = test_playlist.get("id")
            
            self.run_test(
                f"Get Playlist {playlist_id}", 
                "GET", 
                f"playlists/{playlist_id}", 
                200
            )

    def test_favorites_operations(self, track_id):
        """Test favorites operations"""
        print("\n🎵 Testing Favorites Operations...")
        
        if not track_id:
            print("❌ No track ID available for favorites testing")
            return
            
        # Check if track is favorite
        self.run_test(
            "Check Favorite Status", 
            "GET", 
            f"favorites/check/{track_id}", 
            200
        )
        
        # Add to favorites
        self.run_test(
            "Add to Favorites", 
            "POST", 
            f"favorites/{track_id}", 
            200
        )
        
        # Get all favorites
        self.run_test("Get All Favorites", "GET", "favorites", 200)
        
        # Remove from favorites
        self.run_test(
            "Remove from Favorites", 
            "DELETE", 
            f"favorites/{track_id}", 
            200
        )

    def test_search_operations(self):
        """Test search/collector operations"""
        print("\n🎵 Testing Search Operations...")
        
        # Test search
        search_data = {"query": "midnight", "limit": 5}
        self.run_test(
            "Search Tracks", 
            "POST", 
            "collector/search", 
            200, 
            data=search_data
        )
        
        # Test discover
        self.run_test("Discover by Genre", "GET", "collector/discover", 200)

    def test_ai_playlist_generation(self):
        """Test AI playlist generation"""
        print("\n🎵 Testing AI Playlist Generation...")
        
        ai_request = {
            "mood": "Happy",
            "genres": ["Electronic", "Pop"],
            "description": "Test playlist for energetic mood"
        }
        
        success, ai_response = self.run_test(
            "Generate AI Playlist", 
            "POST", 
            "ai/generate-playlist", 
            200, 
            data=ai_request
        )
        
        if success:
            print(f"   Generated playlist: {ai_response.get('name', 'Unknown')}")

    def print_summary(self):
        """Print test summary"""
        print(f"\n📊 Test Summary")
        print(f"=" * 50)
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        # Print failed tests
        failed_tests = [t for t in self.test_results if not t["success"]]
        if failed_tests:
            print(f"\n❌ Failed Tests:")
            for test in failed_tests:
                print(f"   - {test['test_name']}: {test.get('error_detail', 'Unknown error')}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    print("🎵 Music Player API Testing")
    print("=" * 50)
    
    tester = MusicPlayerAPITester()
    
    # Run all tests
    tracks = tester.test_basic_endpoints()
    track_id = tester.test_track_operations(tracks)
    tester.test_playlist_operations()
    tester.test_favorites_operations(track_id)
    tester.test_search_operations()
    tester.test_ai_playlist_generation()
    
    # Print summary
    all_passed = tester.print_summary()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            "timestamp": datetime.now().isoformat(),
            "summary": {
                "tests_run": tester.tests_run,
                "tests_passed": tester.tests_passed,
                "success_rate": (tester.tests_passed/tester.tests_run)*100
            },
            "detailed_results": tester.test_results
        }, f, indent=2)
    
    return 0 if all_passed else 1

if __name__ == "__main__":
    sys.exit(main())