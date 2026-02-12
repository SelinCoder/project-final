import requests
import sys
import json
import tempfile
import os
from datetime import datetime

class BabyTranslatorAPITester:
    def __init__(self, base_url="https://baby-translator-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.results = []

    def log_result(self, test_name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": test_name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {test_name}")
        if details:
            print(f"    Details: {details}")

    def test_root_endpoint(self):
        """Test /api/ endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "Baby Translator API" in data["message"]:
                    self.log_result("Root API endpoint", True, f"Status: {response.status_code}, Message: {data['message']}")
                    return True
                else:
                    self.log_result("Root API endpoint", False, f"Unexpected response format: {data}")
                    return False
            else:
                self.log_result("Root API endpoint", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Root API endpoint", False, f"Error: {str(e)}")
            return False

    def test_sounds_endpoint(self):
        """Test /api/sounds endpoint"""
        try:
            response = requests.get(f"{self.api_url}/sounds", timeout=10)
            
            if response.status_code == 200:
                sounds = response.json()
                
                # Check if we have 5 sounds
                if len(sounds) == 5:
                    # Check if all expected sounds are present
                    expected_sounds = ["neh", "owh", "heh", "eairh", "eh"]
                    sound_ids = [sound["id"] for sound in sounds]
                    
                    if all(sound_id in sound_ids for sound_id in expected_sounds):
                        # Check structure of first sound
                        first_sound = sounds[0]
                        required_fields = ["id", "name", "meaning", "description", "tip", "color", "image_url"]
                        
                        if all(field in first_sound for field in required_fields):
                            self.log_result("Sounds endpoint", True, f"All 5 Dunstan sounds returned with correct structure")
                            return True
                        else:
                            missing_fields = [field for field in required_fields if field not in first_sound]
                            self.log_result("Sounds endpoint", False, f"Missing fields: {missing_fields}")
                            return False
                    else:
                        missing_sounds = [sound_id for sound_id in expected_sounds if sound_id not in sound_ids]
                        self.log_result("Sounds endpoint", False, f"Missing sounds: {missing_sounds}")
                        return False
                else:
                    self.log_result("Sounds endpoint", False, f"Expected 5 sounds, got {len(sounds)}")
                    return False
            else:
                self.log_result("Sounds endpoint", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Sounds endpoint", False, f"Error: {str(e)}")
            return False

    def test_analyze_cry_endpoint(self):
        """Test /api/analyze-cry endpoint with a dummy audio file"""
        try:
            # Create a dummy audio file (webm format)
            dummy_audio_data = b'\x1a\x45\xdf\xa3' + b'\x00' * 1000  # Minimal webm header + padding
            
            files = {
                'audio': ('test_cry.webm', dummy_audio_data, 'audio/webm')
            }
            
            response = requests.post(f"{self.api_url}/analyze-cry", files=files, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                
                # Check response structure
                required_fields = ["sound", "confidence", "fun_message"]
                if all(field in result for field in required_fields):
                    # Check sound object structure
                    sound = result["sound"]
                    sound_fields = ["id", "name", "meaning", "description", "tip", "color", "image_url"]
                    
                    if all(field in sound for field in sound_fields):
                        # Check if confidence is a valid percentage
                        confidence = result["confidence"]
                        if 0 <= confidence <= 1:
                            self.log_result("Analyze cry endpoint", True, f"Analysis successful, sound: {sound['name']}, confidence: {confidence:.2%}")
                            return True
                        else:
                            self.log_result("Analyze cry endpoint", False, f"Invalid confidence value: {confidence}")
                            return False
                    else:
                        missing_fields = [field for field in sound_fields if field not in sound]
                        self.log_result("Analyze cry endpoint", False, f"Missing sound fields: {missing_fields}")
                        return False
                else:
                    missing_fields = [field for field in required_fields if field not in result]
                    self.log_result("Analyze cry endpoint", False, f"Missing response fields: {missing_fields}")
                    return False
            elif response.status_code == 400:
                # Check if it's a proper error response for small file
                try:
                    error_data = response.json()
                    if "detail" in error_data and "too small" in error_data["detail"]:
                        self.log_result("Analyze cry endpoint", True, "Properly rejects small audio files")
                        return True
                    else:
                        self.log_result("Analyze cry endpoint", False, f"Unexpected 400 error: {error_data}")
                        return False
                except:
                    self.log_result("Analyze cry endpoint", False, f"400 error with invalid JSON response")
                    return False
            else:
                self.log_result("Analyze cry endpoint", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Analyze cry endpoint", False, f"Error: {str(e)}")
            return False

    def test_individual_sound_endpoint(self):
        """Test /api/sounds/{sound_id} endpoint"""
        try:
            # Test with a valid sound ID
            response = requests.get(f"{self.api_url}/sounds/neh", timeout=10)
            
            if response.status_code == 200:
                sound = response.json()
                required_fields = ["id", "name", "meaning", "description", "tip", "color", "image_url"]
                
                if all(field in sound for field in required_fields):
                    if sound["id"] == "neh" and sound["name"] == "Neh":
                        self.log_result("Individual sound endpoint", True, f"Successfully retrieved sound: {sound['name']}")
                        return True
                    else:
                        self.log_result("Individual sound endpoint", False, f"Incorrect sound data: {sound}")
                        return False
                else:
                    missing_fields = [field for field in required_fields if field not in sound]
                    self.log_result("Individual sound endpoint", False, f"Missing fields: {missing_fields}")
                    return False
            else:
                self.log_result("Individual sound endpoint", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Individual sound endpoint", False, f"Error: {str(e)}")
            return False

    def test_invalid_sound_endpoint(self):
        """Test /api/sounds/{sound_id} endpoint with invalid ID"""
        try:
            response = requests.get(f"{self.api_url}/sounds/invalid_sound", timeout=10)
            
            if response.status_code == 404:
                self.log_result("Invalid sound endpoint", True, "Properly returns 404 for invalid sound ID")
                return True
            else:
                self.log_result("Invalid sound endpoint", False, f"Expected 404, got {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Invalid sound endpoint", False, f"Error: {str(e)}")
            return False

    def test_sounds_sample_audio_field(self):
        """Test that /api/sounds returns sample_audio_url field for each sound"""
        try:
            response = requests.get(f"{self.api_url}/sounds", timeout=10)
            
            if response.status_code == 200:
                sounds = response.json()
                
                # Check if all sounds have sample_audio_url field
                sounds_with_audio = [sound for sound in sounds if "sample_audio_url" in sound and sound["sample_audio_url"]]
                
                if len(sounds_with_audio) == len(sounds):
                    self.log_result("Sounds sample audio field", True, f"All {len(sounds)} sounds have sample_audio_url field")
                    return True
                else:
                    missing_audio = len(sounds) - len(sounds_with_audio)
                    self.log_result("Sounds sample audio field", False, f"{missing_audio} sounds missing sample_audio_url field")
                    return False
            else:
                self.log_result("Sounds sample audio field", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Sounds sample audio field", False, f"Error: {str(e)}")
            return False

    def test_stats_endpoint(self):
        """Test /api/stats endpoint"""
        try:
            response = requests.get(f"{self.api_url}/stats", timeout=10)
            
            if response.status_code == 200:
                stats = response.json()
                
                # Check required fields for stats structure
                required_fields = ["total_analyses", "sound_distribution", "hourly_distribution", "daily_distribution", "insights"]
                
                if all(field in stats for field in required_fields):
                    # Check if insights is a list
                    if isinstance(stats["insights"], list):
                        self.log_result("Stats endpoint", True, f"Stats structure correct, total analyses: {stats['total_analyses']}")
                        return True
                    else:
                        self.log_result("Stats endpoint", False, "Insights field is not a list")
                        return False
                else:
                    missing_fields = [field for field in required_fields if field not in stats]
                    self.log_result("Stats endpoint", False, f"Missing fields: {missing_fields}")
                    return False
            else:
                self.log_result("Stats endpoint", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Stats endpoint", False, f"Error: {str(e)}")
            return False

    def test_members_endpoint(self):
        """Test /api/members endpoint for creating/retrieving members"""
        try:
            # Test creating a new member
            test_email = f"test_{datetime.now().strftime('%Y%m%d_%H%M%S')}@example.com"
            member_data = {
                "email": test_email,
                "name": "Test User"
            }
            
            response = requests.post(f"{self.api_url}/members", json=member_data, timeout=10)
            
            if response.status_code == 200:
                member = response.json()
                
                # Check required fields
                required_fields = ["id", "email", "created_at", "analysis_count"]
                
                if all(field in member for field in required_fields):
                    if member["email"] == test_email:
                        self.log_result("Members endpoint", True, f"Member created successfully: {member['email']}")
                        return True
                    else:
                        self.log_result("Members endpoint", False, f"Email mismatch: expected {test_email}, got {member['email']}")
                        return False
                else:
                    missing_fields = [field for field in required_fields if field not in member]
                    self.log_result("Members endpoint", False, f"Missing fields: {missing_fields}")
                    return False
            else:
                self.log_result("Members endpoint", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Members endpoint", False, f"Error: {str(e)}")
            return False

    def test_analyze_cry_with_member_email(self):
        """Test /api/analyze-cry endpoint with member_email parameter"""
        try:
            # Create a test member first
            test_email = f"test_analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}@example.com"
            member_data = {"email": test_email, "name": "Test Analysis User"}
            
            member_response = requests.post(f"{self.api_url}/members", json=member_data, timeout=10)
            
            if member_response.status_code != 200:
                self.log_result("Analyze cry with member email", False, "Failed to create test member")
                return False
            
            # Create a larger dummy audio file
            dummy_audio_data = b'\x1a\x45\xdf\xa3' + b'dummy_audio_content' * 100  # Larger file
            
            files = {
                'audio': ('test_cry.webm', dummy_audio_data, 'audio/webm')
            }
            
            # Test analyze-cry with member email
            url_with_member = f"{self.api_url}/analyze-cry?member_email={test_email}"
            response = requests.post(url_with_member, files=files, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                
                # Check if analysis_id is returned
                if "analysis_id" in result and result["analysis_id"]:
                    self.log_result("Analyze cry with member email", True, f"Analysis saved with ID: {result['analysis_id']}")
                    return True
                else:
                    self.log_result("Analyze cry with member email", False, "No analysis_id returned")
                    return False
            else:
                self.log_result("Analyze cry with member email", False, f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Analyze cry with member email", False, f"Error: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all backend tests"""
        print("🧪 Starting Baby Translator API Tests...")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 50)
        
        # Run all tests
        self.test_root_endpoint()
        self.test_sounds_endpoint()
        self.test_sounds_sample_audio_field()
        self.test_individual_sound_endpoint()
        self.test_invalid_sound_endpoint()
        self.test_stats_endpoint()
        self.test_members_endpoint()
        self.test_analyze_cry_endpoint()
        self.test_analyze_cry_with_member_email()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return False

def main():
    tester = BabyTranslatorAPITester()
    success = tester.run_all_tests()
    
    # Save results to file
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'total_tests': tester.tests_run,
                'passed_tests': tester.tests_passed,
                'success_rate': tester.tests_passed / tester.tests_run if tester.tests_run > 0 else 0,
                'timestamp': datetime.now().isoformat()
            },
            'results': tester.results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())