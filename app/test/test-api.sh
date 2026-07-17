#!/bin/bash
# BAIT - API Tests
# Tests authentication endpoints

BASE_URL="${BASE_URL:-http://localhost:3000}"
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

pass() { echo -e "${GREEN}✓ PASS${NC}: $1"; ((pass++)); }
fail() { echo -e "${RED}✗ FAIL${NC}: $1"; ((fail++)); }

pass=0
fail=0

echo "=== BAIT API Tests ==="
echo "Base URL: $BASE_URL"
echo ""

# Test health endpoint
echo "--- Health Check ---"
if curl -s "$BASE_URL/health" | grep -q "ok"; then
  pass "Health endpoint returns ok"
else
  fail "Health endpoint"
fi
echo ""

# Test CSRF token endpoint
echo "--- CSRF Token ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
if [ -n "$CSRF" ] && [ "$CSRF" != "null" ]; then
  pass "CSRF token endpoint returns token"
else
  fail "CSRF token endpoint"
  CSRF="dummy_csrf"
fi
echo ""

# Test login without credentials
echo "--- Login: Missing Credentials ---"
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login" -H "Content-Type: application/json" -d '{}')
if echo "$resp" | grep -q "400"; then
  pass "Login rejects missing credentials"
else
  fail "Login missing credentials"
fi
echo ""

# Test login with wrong credentials
echo "--- Login: Invalid Credentials ---"
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login" -H "Content-Type: application/json" -d '{"username":"test","password":"wrong"}')
if echo "$resp" | grep -q "401"; then
  pass "Login rejects invalid credentials"
else
  fail "Login invalid credentials"
fi
echo ""

# Test login with valid credentials
echo "--- Login: Valid Credentials ---"
TOKEN=$(curl -s -X POST "$BASE_URL/api/login" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}' | jq -r .token)
if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ]; then
  pass "Login with valid credentials returns token"
else
  fail "Login valid credentials"
  TOKEN="dummy_token"
fi
echo ""

# Test /api/me without token
echo "--- Auth Check: No Token ---"
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me")
if echo "$resp" | grep -q "401"; then
  pass "/api/me returns 401 without token"
else
  fail "/api/me without token"
fi
echo ""

# Test /api/me with valid token
echo "--- Auth Check: Valid Token ---"
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me" -H "Authorization: Bearer $TOKEN")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "/api/me accepts valid token"
else
  fail "/api/me valid token"
fi
echo ""

# Test login-cookie without CSRF
echo "--- Login Cookie: No CSRF ---"
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-cookie" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
if echo "$resp" | grep -q "403"; then
  pass "Login-cookie rejects request without CSRF"
else
  fail "Login-cookie without CSRF"
fi
echo ""

# Test login-cookie with invalid CSRF
echo "--- Login Cookie: Invalid CSRF ---"
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: invalid_token" \
  -d '{"username":"test","password":"password"}')
if echo "$resp" | grep -q "403"; then
  pass "Login-cookie rejects invalid CSRF"
else
  fail "Login-cookie invalid CSRF"
fi
echo ""

# Test login-cookie with valid CSRF and credentials
echo "--- Login Cookie: Valid CSRF + Credentials ---"
COOKIE_RESP=$(curl -s -c - -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}')
if echo "$COOKIE_RESP" | grep -q '"success":true'; then
  pass "Login-cookie with valid CSRF succeeds"
else
  fail "Login-cookie valid CSRF"
fi
echo ""

# Test /api/me with cookie
echo "--- Auth Check: Cookie ---"
COOKIE_FILE=$(mktemp)
CSRF2=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF2" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "/api/me accepts cookie auth"
else
  fail "/api/me cookie auth"
fi
rm -f "$COOKIE_FILE"
echo ""

# Test logout
echo "--- Logout ---"
LOGOUT_RESP=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/logout" -H "Authorization: Bearer $TOKEN")
if echo "$LOGOUT_RESP" | grep -q '"success":true'; then
  pass "Logout succeeds"
else
  fail "Logout"
fi
echo ""

# Test token invalidated after logout
echo "--- Token After Logout ---"
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me" -H "Authorization: Bearer $TOKEN")
if echo "$resp" | grep -q "401"; then
  pass "Token is invalidated after logout"
else
  fail "Token after logout"
fi
echo ""

# Test reset
echo "--- Reset ---"
# First login to create a token
TOKEN2=$(curl -s -X POST "$BASE_URL/api/login" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}' | jq -r .token)
# Then reset (with confirmation)
RESET_RESP=$(curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}')
if echo "$RESET_RESP" | grep -q '"success":true'; then
  pass "Reset succeeds"
else
  fail "Reset"
fi

# Verify token is now invalid
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me" -H "Authorization: Bearer $TOKEN2")
if echo "$resp" | grep -q "401"; then
  pass "Tokens cleared after reset"
else
  fail "Tokens after reset"
fi
echo ""

# Test simple form login
echo "--- Simple Form Login ---"
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-simple" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
if echo "$resp" | grep -q '"success":true'; then
  pass "Simple form login succeeds"
else
  fail "Simple form login"
fi
echo ""

# Test simple form login without CSRF
echo "--- Simple Form: No CSRF Required ---"
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-simple" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
if echo "$resp" | grep -q '"success":true'; then
  pass "Simple form works without CSRF"
else
  fail "Simple form without CSRF"
fi
echo ""

# Test complex form login
echo "--- Complex Form Login ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-complex" -H "Content-Type: application/json" -H "x-csrf-token: $CSRF" -d '{"username":"test","password":"password","action":"login","agree":true}')
if echo "$resp" | grep -q '"success":true'; then
  pass "Complex form login succeeds"
else
  fail "Complex form login"
fi
echo ""

# Test complex form login without dropdown
echo "--- Complex Form: Missing Dropdown ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-complex" -H "Content-Type: application/json" -H "x-csrf-token: $CSRF" -d '{"username":"test","password":"password","action":"","agree":true}')
if echo "$resp" | grep -q "400"; then
  pass "Complex form rejects missing dropdown"
else
  fail "Complex form missing dropdown"
fi
echo ""

# Test complex form login without checkbox
echo "--- Complex Form: Missing Checkbox ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-complex" -H "Content-Type: application/json" -H "x-csrf-token: $CSRF" -d '{"username":"test","password":"password","action":"login","agree":false}')
if echo "$resp" | grep -q "400"; then
  pass "Complex form rejects missing checkbox"
else
  fail "Complex form missing checkbox"
fi
echo ""

# Test HTTP Basic auth
echo "--- HTTP Basic Auth ---"
AUTH=$(echo -n "test:password" | base64)
resp=$(curl -s -w "%{http_code}" -H "Authorization: Basic $AUTH" "$BASE_URL/api/http-auth")
if echo "$resp" | grep -q '"token"'; then
  pass "HTTP Basic auth succeeds"
else
  fail "HTTP Basic auth"
fi
echo ""

# Test HTTP Basic auth with invalid credentials
echo "--- HTTP Basic Auth: Invalid ---"
AUTH=$(echo -n "test:wrong" | base64)
resp=$(curl -s -w "%{http_code}" -H "Authorization: Basic $AUTH" "$BASE_URL/api/http-auth")
if echo "$resp" | grep -q "401"; then
  pass "HTTP Basic auth rejects invalid credentials"
else
  fail "HTTP Basic auth invalid"
fi
echo ""

# Test delay login
echo "--- Delay Login ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
resp=$(curl -s -w "%{http_code}" --max-time 10 -X POST "$BASE_URL/api/login-delay" -H "Content-Type: application/json" -H "x-csrf-token: $CSRF" -d '{"username":"test","password":"password"}')
if echo "$resp" | grep -q '"success":true'; then
  pass "Delay login succeeds"
else
  fail "Delay login"
fi
echo ""

# Test OCR captcha generation
echo "--- OCR Captcha Generation ---"
CAPTCHA_RESP=$(curl -s "$BASE_URL/api/ocr-captcha")
CAPTCHA_ID=$(echo "$CAPTCHA_RESP" | jq -r .id)
CAPTCHA_IMG=$(echo "$CAPTCHA_RESP" | jq -r .image)
if [ -n "$CAPTCHA_ID" ] && [ "$CAPTCHA_ID" != "null" ] && [ -n "$CAPTCHA_IMG" ]; then
  pass "OCR captcha generates successfully"
else
  fail "OCR captcha generation"
  CAPTCHA_ID="invalid"
fi
echo ""

# Test OCR login with invalid captcha
echo "--- OCR Login: Invalid Captcha ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-ocr" -H "Content-Type: application/json" -H "x-csrf-token: $CSRF" -d "{\"username\":\"test\",\"password\":\"password\",\"captchaText\":\"wrong\",\"captchaId\":\"$CAPTCHA_ID\"}")
if echo "$resp" | grep -q "400"; then
  pass "OCR login rejects invalid captcha"
else
  fail "OCR login invalid captcha"
fi
echo ""

# Test security question step 1
echo "--- Security Question Step 1 ---"
SEC_RESP=$(curl -s -X POST "$BASE_URL/api/login-security-step1" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
SEC_STEP=$(echo "$SEC_RESP" | jq -r .stepToken)
SEC_QUESTION=$(echo "$SEC_RESP" | jq -r .question)
if [ -n "$SEC_STEP" ] && [ "$SEC_STEP" != "null" ] && [ -n "$SEC_QUESTION" ]; then
  pass "Security question step 1 succeeds"
else
  fail "Security question step 1"
  SEC_STEP="invalid"
fi
echo ""

# Test security question step 2 with wrong answer
echo "--- Security Question Step 2: Wrong Answer ---"
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-security-step2" -H "Content-Type: application/json" -d "{\"stepToken\":\"$SEC_STEP\",\"answer\":\"wrong\"}")
if echo "$resp" | grep -q "401"; then
  pass "Security question step 2 rejects wrong answer"
else
  fail "Security question step 2 wrong answer"
fi
echo ""

# Test popup login
echo "--- Popup Login ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-popup" -H "Content-Type: application/json" -H "x-csrf-token: $CSRF" -d '{"username":"test","password":"password"}')
if echo "$resp" | grep -q '"success":true'; then
  pass "Popup login succeeds"
else
  fail "Popup login"
fi
echo ""

# Test interactive login
echo "--- Interactive Login ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
resp=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/api/login-interactive" -H "Content-Type: application/json" -H "x-csrf-token: $CSRF" -d '{"username":"test","password":"password","captchaText":"anything"}')
if echo "$resp" | grep -q '"success":true'; then
  pass "Interactive login succeeds (mocked)"
else
  fail "Interactive login"
fi
echo ""

# Test JWT login
echo "--- JWT Login ---"
JWT_RESP=$(curl -s -X POST "$BASE_URL/api/login-jwt" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
JWT_TOKEN=$(echo "$JWT_RESP" | jq -r .token)
if [ -n "$JWT_TOKEN" ] && [ "$JWT_TOKEN" != "null" ]; then
  pass "JWT login succeeds"
else
  fail "JWT login"
  JWT_TOKEN="invalid"
fi
echo ""

# Test JWT auth check
echo "--- JWT Auth Check ---"
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me-jwt" -H "Authorization: Bearer $JWT_TOKEN")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "JWT /api/me-jwt accepts valid token"
else
  fail "JWT /api/me-jwt"
fi
echo ""

# Test JWT invalid token
echo "--- JWT Invalid Token ---"
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me-jwt" -H "Authorization: Bearer invalid.jwt.token")
if echo "$resp" | grep -q "401"; then
  pass "JWT rejects invalid token"
else
  fail "JWT invalid token"
fi
echo ""

# Test API Key generation
echo "--- API Key Generation ---"
APIKEY_RESP=$(curl -s -X POST "$BASE_URL/api/generate-apikey" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
API_KEY=$(echo "$APIKEY_RESP" | jq -r .apiKey)
if [ -n "$API_KEY" ] && [ "$API_KEY" != "null" ]; then
  pass "API key generation succeeds"
else
  fail "API key generation"
  API_KEY="invalid"
fi
echo ""

# Test API Key auth
echo "--- API Key Auth ---"
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me-apikey" -H "X-API-Key: $API_KEY")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "API key auth succeeds"
else
  fail "API key auth"
fi
echo ""

# Test API Key invalid
echo "--- API Key Invalid ---"
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me-apikey" -H "X-API-Key: invalid_key")
if echo "$resp" | grep -q "401"; then
  pass "API key rejects invalid key"
else
  fail "API key invalid"
fi
echo ""

# Test Magic Link request
echo "--- Magic Link Request ---"
ML_RESP=$(curl -s -X POST "$BASE_URL/api/magiclink-request" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
ML_TOKEN=$(echo "$ML_RESP" | jq -r .linkToken)
if [ -n "$ML_TOKEN" ] && [ "$ML_TOKEN" != "null" ]; then
  pass "Magic link request succeeds"
else
  fail "Magic link request"
  ML_TOKEN="invalid"
fi
echo ""

# Test Magic Link verify with invalid token
echo "--- Magic Link Verify Invalid ---"
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/magiclink-verify?token=invalid_token")
if echo "$resp" | grep -q "401"; then
  pass "Magic link rejects invalid token"
else
  fail "Magic link invalid token"
fi
echo ""

# Summary
echo "=== Summary ==="
echo -e "Passed: ${GREEN}$pass${NC}"
echo -e "Failed: ${RED}$fail${NC}"

if [ $fail -eq 0 ]; then
  echo -e "\n${GREEN}All tests passed!${NC}"
  exit 0
else
  echo -e "\n${RED}Some tests failed!${NC}"
  exit 1
fi
