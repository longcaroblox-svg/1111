#!/usr/bin/env python3
"""
TikTok TTS Backend API Testing Suite
Tests all backend endpoints for the TikTok TTS application
"""

import requests
import json
import sys
from datetime import datetime
import time

class TikTokTTSAPITester:
    def __init__(self, base_url="https://tiktok-tts-creator.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details="", response_data=None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "response_data": response_data,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")
        if not success and response_data:
            print(f"    Response: {response_data}")
        print()

    def test_health_check(self):
        """Test GET /api/ - Health check endpoint"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and "TikTok TTS" in data["message"]:
                    self.log_test("Health Check", True, f"Status: {response.status_code}, Message: {data['message']}")
                    return True
                else:
                    self.log_test("Health Check", False, f"Unexpected response format", data)
                    return False
            else:
                self.log_test("Health Check", False, f"Status: {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Health Check", False, f"Request failed: {str(e)}")
            return False

    def test_get_voices(self):
        """Test GET /api/voices - Get Vietnamese voices list"""
        try:
            response = requests.get(f"{self.api_url}/voices", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "voices" in data and isinstance(data["voices"], list):
                    voices = data["voices"]
                    if len(voices) > 0:
                        # Check if voices have required fields
                        first_voice = voices[0]
                        required_fields = ["id", "name", "gender", "region"]
                        if all(field in first_voice for field in required_fields):
                            vietnamese_voices = [v for v in voices if "vi_" in v["id"]]
                            self.log_test("Get Voices", True, 
                                        f"Found {len(voices)} voices, {len(vietnamese_voices)} Vietnamese voices")
                            return voices
                        else:
                            self.log_test("Get Voices", False, "Voice objects missing required fields", data)
                            return None
                    else:
                        self.log_test("Get Voices", False, "No voices returned", data)
                        return None
                else:
                    self.log_test("Get Voices", False, "Invalid response format", data)
                    return None
            else:
                self.log_test("Get Voices", False, f"Status: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_test("Get Voices", False, f"Request failed: {str(e)}")
            return None

    def test_single_tts(self, voice_id="vi_001"):
        """Test POST /api/tts - Generate single TTS audio"""
        try:
            payload = {
                "text": "Xin chào, đây là test TikTok TTS tiếng Việt",
                "voice_id": voice_id,
                "speed": 1.0
            }
            
            response = requests.post(
                f"{self.api_url}/tts", 
                json=payload, 
                timeout=30,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["id", "text", "voice_id", "voice_name", "speed", "filename", "file_url"]
                if all(field in data for field in required_fields):
                    # Test if audio file is accessible
                    audio_url = f"{self.base_url}{data['file_url']}"
                    audio_response = requests.get(audio_url, timeout=10)
                    
                    if audio_response.status_code == 200:
                        # Check if response contains actual audio or error message
                        content = audio_response.text[:100] if len(audio_response.content) < 1000 else "Audio content"
                        if "Couldn't load speech" in content or "error" in content.lower():
                            self.log_test("Single TTS Generation", False, 
                                        f"TikTok API error in audio: {content}")
                            return None
                        self.log_test("Single TTS Generation", True, 
                                    f"Audio generated: {data['filename']}, Voice: {data['voice_name']}")
                        return data
                    else:
                        self.log_test("Single TTS Generation", False, 
                                    f"Audio file not accessible: {audio_response.status_code}")
                        return None
                else:
                    self.log_test("Single TTS Generation", False, "Response missing required fields", data)
                    return None
            else:
                self.log_test("Single TTS Generation", False, 
                            f"Status: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_test("Single TTS Generation", False, f"Request failed: {str(e)}")
            return None

    def test_batch_tts(self, voice_id="vi_001"):
        """Test POST /api/tts/batch - Generate batch TTS audios"""
        try:
            payload = {
                "texts": [
                    "Văn bản thứ nhất cho test batch",
                    "Văn bản thứ hai cho test batch", 
                    "Văn bản thứ ba cho test batch"
                ],
                "voice_id": voice_id,
                "speed": 1.2
            }
            
            response = requests.post(
                f"{self.api_url}/tts/batch", 
                json=payload, 
                timeout=60,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                required_fields = ["batch_id", "audios", "total"]
                if all(field in data for field in required_fields):
                    if data["total"] == len(payload["texts"]) and len(data["audios"]) == data["total"]:
                        # Test first audio file accessibility
                        if data["audios"]:
                            first_audio = data["audios"][0]
                            audio_url = f"{self.base_url}{first_audio['file_url']}"
                            audio_response = requests.get(audio_url, timeout=10)
                            
                            if audio_response.status_code == 200:
                                # Check if response contains actual audio or error message
                                content = audio_response.text[:100] if len(audio_response.content) < 1000 else "Audio content"
                                if "Couldn't load speech" in content or "error" in content.lower():
                                    self.log_test("Batch TTS Generation", False, 
                                                f"TikTok API error in audio: {content}")
                                    return None
                                self.log_test("Batch TTS Generation", True, 
                                            f"Generated {data['total']} audios, Batch ID: {data['batch_id']}")
                                return data
                            else:
                                self.log_test("Batch TTS Generation", False, 
                                            f"First audio file not accessible: {audio_response.status_code}")
                                return None
                        else:
                            self.log_test("Batch TTS Generation", False, "No audios in batch response", data)
                            return None
                    else:
                        self.log_test("Batch TTS Generation", False, 
                                    f"Audio count mismatch: expected {len(payload['texts'])}, got {data['total']}", data)
                        return None
                else:
                    self.log_test("Batch TTS Generation", False, "Response missing required fields", data)
                    return None
            else:
                self.log_test("Batch TTS Generation", False, 
                            f"Status: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_test("Batch TTS Generation", False, f"Request failed: {str(e)}")
            return None

    def test_get_history(self):
        """Test GET /api/history - Get generation history"""
        try:
            response = requests.get(f"{self.api_url}/history", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get History", True, f"Retrieved {len(data)} history records")
                    return data
                else:
                    self.log_test("Get History", False, "Response is not a list", data)
                    return None
            else:
                self.log_test("Get History", False, f"Status: {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_test("Get History", False, f"Request failed: {str(e)}")
            return None

    def test_audio_serving(self, filename):
        """Test GET /api/audio/{filename} - Serve audio file"""
        try:
            response = requests.get(f"{self.api_url}/audio/{filename}", timeout=10)
            
            if response.status_code == 200:
                content_type = response.headers.get('content-type', '')
                if 'audio' in content_type.lower():
                    content_length = len(response.content)
                    self.log_test("Audio Serving", True, 
                                f"Audio file served: {filename}, Size: {content_length} bytes, Type: {content_type}")
                    return True
                else:
                    self.log_test("Audio Serving", False, 
                                f"Invalid content type: {content_type}")
                    return False
            elif response.status_code == 404:
                self.log_test("Audio Serving", True, 
                            f"Correctly returned 404 for non-existent file: {filename}")
                return True
            else:
                self.log_test("Audio Serving", False, 
                            f"Status: {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Audio Serving", False, f"Request failed: {str(e)}")
            return False

    def run_comprehensive_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting TikTok TTS Backend API Tests")
        print("=" * 50)
        
        # Test 1: Health Check
        health_ok = self.test_health_check()
        if not health_ok:
            print("❌ Health check failed - stopping tests")
            return self.generate_report()
        
        # Test 2: Get Voices
        voices = self.test_get_voices()
        if not voices:
            print("❌ Voice retrieval failed - stopping tests")
            return self.generate_report()
        
        # Test 3: Single TTS Generation
        single_audio = self.test_single_tts(voices[0]["id"])
        
        # Test 4: Batch TTS Generation  
        batch_result = self.test_batch_tts(voices[0]["id"])
        
        # Test 5: Get History
        history = self.test_get_history()
        
        # Test 6: Audio Serving (if we have generated audio)
        if single_audio:
            self.test_audio_serving(single_audio["filename"])
        
        # Test 7: Audio Serving with non-existent file
        self.test_audio_serving("non_existent_file.mp3")
        
        return self.generate_report()

    def generate_report(self):
        """Generate final test report"""
        print("=" * 50)
        print("📊 TEST SUMMARY")
        print("=" * 50)
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("\n🎉 All tests passed! Backend API is working correctly.")
            return True
        else:
            print(f"\n⚠️  {self.tests_run - self.tests_passed} test(s) failed. Check details above.")
            return False

def main():
    """Main test execution"""
    tester = TikTokTTSAPITester()
    success = tester.run_comprehensive_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'total_tests': tester.tests_run,
                'passed_tests': tester.tests_passed,
                'failed_tests': tester.tests_run - tester.tests_passed,
                'success_rate': (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
                'timestamp': datetime.now().isoformat()
            },
            'detailed_results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())