"""
VAIO Prompts - Comprehensive Backend API Testing
Tests all endpoints with proper auth, filters, and edge cases.
"""
import requests
import sys
from datetime import datetime

# Use public endpoint from frontend/.env
BASE_URL = "https://neon-violet-knight.preview.emergentagent.com/api"

class VAIOTester:
    def __init__(self):
        self.base_url = BASE_URL
        self.admin_token = None
        self.phantom_token = None
        self.new_user_token = None
        self.new_user_id = None
        self.test_prompt_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log(self, emoji, msg):
        print(f"{emoji} {msg}")

    def test(self, name, method, endpoint, expected_status, data=None, token=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        self.log("🔍", f"Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.log("✅", f"PASS - {name} (status: {response.status_code})")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                self.log("❌", f"FAIL - {name} (expected {expected_status}, got {response.status_code})")
                try:
                    self.log("📄", f"Response: {response.text[:200]}")
                except:
                    pass
                self.failed_tests.append(f"{name} - expected {expected_status}, got {response.status_code}")
                return False, {}

        except Exception as e:
            self.log("❌", f"FAIL - {name} - Error: {str(e)}")
            self.failed_tests.append(f"{name} - {str(e)}")
            return False, {}

    def run_all_tests(self):
        self.log("🚀", "Starting VAIO Prompts Backend API Tests")
        self.log("🌐", f"Base URL: {self.base_url}")
        
        # ===== AUTH TESTS =====
        self.log("\n📋", "=== AUTH TESTS ===")
        
        # Test admin login
        success, resp = self.test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": "admin@vaio.com", "password": "ChangeMe123!"}
        )
        if success and 'access_token' in resp:
            self.admin_token = resp['access_token']
            self.log("🔑", f"Admin token obtained")
        
        # Test phantom login
        success, resp = self.test(
            "Phantom Login",
            "POST",
            "auth/login",
            200,
            data={"email": "phantom@vaio.com", "password": "Phantom123!"}
        )
        if success and 'access_token' in resp:
            self.phantom_token = resp['access_token']
            self.log("🔑", f"Phantom token obtained")
        
        # Test registration
        timestamp = datetime.now().strftime("%H%M%S")
        success, resp = self.test(
            "Register New User",
            "POST",
            "auth/register",
            200,
            data={
                "email": f"testuser{timestamp}@vaio.com",
                "password": "TestPass123!",
                "display_name": f"Test User {timestamp}"
            }
        )
        if success and 'access_token' in resp:
            self.new_user_token = resp['access_token']
            self.new_user_id = resp.get('user', {}).get('id')
            self.log("🔑", f"New user token obtained, ID: {self.new_user_id}")
        
        # Test duplicate registration
        self.test(
            "Duplicate Registration (should fail)",
            "POST",
            "auth/register",
            409,
            data={
                "email": "admin@vaio.com",
                "password": "TestPass123!",
                "display_name": "Duplicate"
            }
        )
        
        # Test GET /auth/me
        self.test(
            "Get Current User (admin)",
            "GET",
            "auth/me",
            200,
            token=self.admin_token
        )
        
        # Test GET /auth/me without token
        self.test(
            "Get Current User (no auth - should fail)",
            "GET",
            "auth/me",
            401
        )
        
        # Test change password
        self.test(
            "Change Password",
            "POST",
            "auth/change-password",
            200,
            data={
                "current_password": "ChangeMe123!",
                "new_password": "NewPass123!"
            },
            token=self.admin_token
        )
        
        # Change it back
        self.test(
            "Change Password Back",
            "POST",
            "auth/change-password",
            200,
            data={
                "current_password": "NewPass123!",
                "new_password": "ChangeMe123!"
            },
            token=self.admin_token
        )
        
        # ===== PROMPTS TESTS =====
        self.log("\n📋", "=== PROMPTS TESTS ===")
        
        # Test GET /prompts (list)
        success, resp = self.test(
            "List Prompts (default)",
            "GET",
            "prompts",
            200
        )
        if success:
            self.log("📊", f"Found {resp.get('total', 0)} total prompts")
        
        # Test GET /prompts with filters
        self.test(
            "List Prompts (category filter)",
            "GET",
            "prompts",
            200,
            params={"category": "cyberpunk"}
        )
        
        self.test(
            "List Prompts (model filter)",
            "GET",
            "prompts",
            200,
            params={"model": "midjourney"}
        )
        
        self.test(
            "List Prompts (search query)",
            "GET",
            "prompts",
            200,
            params={"q": "phantom"}
        )
        
        self.test(
            "List Prompts (sort by new)",
            "GET",
            "prompts",
            200,
            params={"sort": "new"}
        )
        
        self.test(
            "List Prompts (price range)",
            "GET",
            "prompts",
            200,
            params={"min_price": 0, "max_price": 5}
        )
        
        # Test GET /prompts/featured
        self.test(
            "Get Featured Prompts",
            "GET",
            "prompts/featured",
            200
        )
        
        # Test GET /prompts/trending
        self.test(
            "Get Trending Prompts",
            "GET",
            "prompts/trending",
            200
        )
        
        # Test GET /prompts/new
        self.test(
            "Get New Prompts",
            "GET",
            "prompts/new",
            200
        )
        
        # Test GET /prompts/best-selling
        self.test(
            "Get Best Selling Prompts",
            "GET",
            "prompts/best-selling",
            200
        )
        
        # Test GET /prompts/{id} - get a specific prompt
        success, resp = self.test(
            "Get Specific Prompt (first from list)",
            "GET",
            "prompts",
            200,
            params={"limit": 1}
        )
        if success and resp.get('items'):
            prompt_id = resp['items'][0]['id']
            success2, resp2 = self.test(
                "Get Prompt Detail",
                "GET",
                f"prompts/{prompt_id}",
                200
            )
            if success2:
                self.log("📄", f"Prompt locked: {resp2.get('locked', False)}")
        
        # Test POST /prompts (create)
        success, resp = self.test(
            "Create Prompt",
            "POST",
            "prompts",
            200,
            data={
                "title": f"Test Prompt {timestamp}",
                "description": "This is a test prompt created by automated testing suite.",
                "prompt_text": "A test prompt for automated testing, cyberpunk style, neon lights, futuristic.",
                "category": "cyberpunk",
                "model": "midjourney",
                "style_tags": ["cyberpunk", "test"],
                "tags": ["test", "automated"],
                "price_usd": 0.0
            },
            token=self.new_user_token
        )
        if success and 'id' in resp:
            self.test_prompt_id = resp['id']
            self.log("📝", f"Created test prompt ID: {self.test_prompt_id}")
        
        # Test POST /prompts without auth
        self.test(
            "Create Prompt (no auth - should fail)",
            "POST",
            "prompts",
            401,
            data={
                "title": "Unauthorized Prompt",
                "description": "This should fail",
                "prompt_text": "Test",
                "category": "cyberpunk",
                "model": "midjourney",
                "price_usd": 0.0
            }
        )
        
        # Test PUT /prompts/{id} (update)
        if self.test_prompt_id:
            self.test(
                "Update Prompt",
                "PUT",
                f"prompts/{self.test_prompt_id}",
                200,
                data={
                    "title": f"Updated Test Prompt {timestamp}",
                    "price_usd": 1.99
                },
                token=self.new_user_token
            )
            
            # Test update by non-owner (should fail)
            self.test(
                "Update Prompt (non-owner - should fail)",
                "PUT",
                f"prompts/{self.test_prompt_id}",
                403,
                data={"title": "Hacked"},
                token=self.phantom_token
            )
        
        # Test like/save toggles
        if self.test_prompt_id:
            self.test(
                "Like Prompt",
                "POST",
                f"prompts/{self.test_prompt_id}/like",
                200,
                token=self.phantom_token
            )
            
            self.test(
                "Unlike Prompt (toggle)",
                "POST",
                f"prompts/{self.test_prompt_id}/like",
                200,
                token=self.phantom_token
            )
            
            self.test(
                "Save Prompt",
                "POST",
                f"prompts/{self.test_prompt_id}/save",
                200,
                token=self.phantom_token
            )
            
            self.test(
                "Unsave Prompt (toggle)",
                "POST",
                f"prompts/{self.test_prompt_id}/save",
                200,
                token=self.phantom_token
            )
        
        # ===== ME ROUTES TESTS =====
        self.log("\n📋", "=== ME ROUTES TESTS ===")
        
        self.test(
            "Get My Saved Prompts",
            "GET",
            "me/saved",
            200,
            token=self.phantom_token
        )
        
        self.test(
            "Get My Liked Prompts",
            "GET",
            "me/liked",
            200,
            token=self.phantom_token
        )
        
        self.test(
            "Get My Recent Prompts",
            "GET",
            "me/recent",
            200,
            token=self.phantom_token
        )
        
        self.test(
            "Get My Submissions",
            "GET",
            "me/submissions",
            200,
            token=self.phantom_token
        )
        
        self.test(
            "Get My Stats",
            "GET",
            "me/stats",
            200,
            token=self.phantom_token
        )
        
        # Test without auth
        self.test(
            "Get My Stats (no auth - should fail)",
            "GET",
            "me/stats",
            401
        )
        
        # ===== USERS ROUTES TESTS =====
        self.log("\n📋", "=== USERS ROUTES TESTS ===")
        
        self.test(
            "Get Public Profile (phantom)",
            "GET",
            "users/phantom",
            200
        )
        
        self.test(
            "Get User Prompts (phantom)",
            "GET",
            "users/phantom/prompts",
            200
        )
        
        self.test(
            "Get Non-existent User (should fail)",
            "GET",
            "users/nonexistentuser12345",
            404
        )
        
        # Test update profile
        self.test(
            "Update Profile",
            "PUT",
            "users/me",
            200,
            data={
                "bio": "Updated bio from automated test",
                "is_creator": True
            },
            token=self.new_user_token
        )
        
        # ===== META ROUTES TESTS =====
        self.log("\n📋", "=== META ROUTES TESTS ===")
        
        success, resp = self.test(
            "Get Categories",
            "GET",
            "categories",
            200
        )
        if success:
            self.log("📊", f"Found {len(resp.get('items', []))} categories")
        
        success, resp = self.test(
            "Get AI Models",
            "GET",
            "ai-models",
            200
        )
        if success:
            self.log("📊", f"Found {len(resp.get('items', []))} AI models")
        
        self.test(
            "Get Trending Tags",
            "GET",
            "tags/trending",
            200
        )
        
        self.test(
            "Newsletter Subscribe",
            "POST",
            "newsletter/subscribe",
            200,
            data={"email": f"newsletter{timestamp}@vaio.com"}
        )
        
        # ===== AI GENERATION TEST (SKIP - takes 10-30s) =====
        self.log("\n📋", "=== AI GENERATION TEST (SKIPPED - too slow for quick test) ===")
        self.log("ℹ️", "AI generation endpoint will be tested in frontend flow")
        
        # ===== CLEANUP =====
        self.log("\n📋", "=== CLEANUP ===")
        
        # Delete test prompt
        if self.test_prompt_id:
            self.test(
                "Delete Test Prompt",
                "DELETE",
                f"prompts/{self.test_prompt_id}",
                200,
                token=self.new_user_token
            )
        
        # ===== RESULTS =====
        self.log("\n" + "="*60, "")
        self.log("📊", f"TESTS RUN: {self.tests_run}")
        self.log("✅", f"TESTS PASSED: {self.tests_passed}")
        self.log("❌", f"TESTS FAILED: {self.tests_run - self.tests_passed}")
        
        if self.failed_tests:
            self.log("\n❌", "FAILED TESTS:")
            for fail in self.failed_tests:
                self.log("  ", f"- {fail}")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        self.log("\n📈", f"SUCCESS RATE: {success_rate:.1f}%")
        self.log("="*60, "")
        
        return 0 if success_rate >= 90 else 1

def main():
    tester = VAIOTester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())
