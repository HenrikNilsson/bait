#!/bin/bash
# BAIT - Flow Tests
# Tests full login flows for each route

BASE_URL="${BASE_URL:-http://localhost:3000}"
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

pass() { echo -e "${GREEN}✓ PASS${NC}: $1"; ((pass++)); }
fail() { echo -e "${RED}✗ FAIL${NC}: $1"; ((fail++)); }

pass=0
fail=0

echo "=== BAIT - Flow Tests ==="
echo "Base URL: $BASE_URL"
echo ""

# Reset before tests
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Ajax flow (localStorage) - uses /api/login + header auth
echo "--- Ajax Flow (localStorage) ---"
TOKEN=$(curl -s -X POST "$BASE_URL/api/login" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}' | jq -r .token)
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me" -H "Authorization: Bearer $TOKEN")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Ajax flow: login + auth check with header"
else
  fail "Ajax flow"
fi

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test SessionStorage flow - same as ajax but uses sessionStorage
echo "--- SessionStorage Flow ---"
TOKEN=$(curl -s -X POST "$BASE_URL/api/login" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}' | jq -r .token)
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me" -H "Authorization: Bearer $TOKEN")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "SessionStorage flow: login + auth check with header"
else
  fail "SessionStorage flow"
fi

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Basic flow (cookie) - uses /api/csrf + /api/login-cookie + cookie auth
echo "--- Basic Flow (Cookie) ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Basic flow: csrf + login-cookie + cookie auth"
else
  fail "Basic flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Modal flow (same as basic - cookie)
echo "--- Modal Flow (Cookie) ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Modal flow: csrf + login-cookie + cookie auth"
else
  fail "Modal flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Honeypot flow - same as basic but with honeypot field
echo "--- Honeypot Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Honeypot flow: csrf + login-cookie + cookie auth"
else
  fail "Honeypot flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test TwoStep flow - same as basic (cookie)
echo "--- TwoStep Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "TwoStep flow: csrf + login-cookie + cookie auth"
else
  fail "TwoStep flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Email flow - same as basic (cookie)
echo "--- Email Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Email flow: csrf + login-cookie + cookie auth"
else
  fail "Email flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Dynamic flow - same as basic
echo "--- Dynamic Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Dynamic flow: csrf + login-cookie + cookie auth"
else
  fail "Dynamic flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test RandomNames flow - same as basic
echo "--- RandomNames Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "RandomNames flow: csrf + login-cookie + cookie auth"
else
  fail "RandomNames flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test RedirectChain flow - same as basic
echo "--- RedirectChain Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "RedirectChain flow: csrf + login-cookie + cookie auth"
else
  fail "RedirectChain flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Shadow DOM flow - same as basic
echo "--- Shadow DOM Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Shadow DOM flow: csrf + login-cookie + cookie auth"
else
  fail "Shadow DOM flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test EmbeddedLogin flow - same as basic
echo "--- EmbeddedLogin Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "EmbeddedLogin flow: csrf + login-cookie + cookie auth"
else
  fail "EmbeddedLogin flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Iframe flow - same as basic
echo "--- Iframe Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Iframe flow: csrf + login-cookie + cookie auth"
else
  fail "Iframe flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test CSRF flow - uses /api/csrf + /api/login-cookie
echo "--- CSRF Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-cookie" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "CSRF flow: csrf + login-cookie + cookie auth"
else
  fail "CSRF flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Simple Form flow - no CSRF, just cookie
echo "--- Simple Form Flow ---"
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-simple" \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Simple Form flow: login-simple + cookie auth"
else
  fail "Simple Form flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Complex Form flow - with dropdown and checkbox
echo "--- Complex Form Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-complex" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password","action":"login","agree":true}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Complex Form flow: login-complex + cookie auth"
else
  fail "Complex Form flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test HTTP Basic flow - Authorization header
echo "--- HTTP Basic Flow ---"
AUTH=$(echo -n "test:password" | base64)
TOKEN=$(curl -s -H "Authorization: Basic $AUTH" "$BASE_URL/api/http-auth" | jq -r .token)
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me" -H "Authorization: Bearer $TOKEN")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "HTTP Basic flow: http-auth + header auth"
else
  fail "HTTP Basic flow"
fi

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Delay flow - with timeout
echo "--- Delay Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" --max-time 10 -X POST "$BASE_URL/api/login-delay" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Delay flow: login-delay + cookie auth"
else
  fail "Delay flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Security Question flow - two-step with question
echo "--- Security Question Flow ---"
SEC_RESP=$(curl -s -X POST "$BASE_URL/api/login-security-step1" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
SEC_STEP=$(echo "$SEC_RESP" | jq -r .stepToken)
SEC_QUESTION=$(echo "$SEC_RESP" | jq -r .question)
case "$SEC_QUESTION" in
  *"city"*) SEC_ANSWER="chicago" ;;
  *"car"*)  SEC_ANSWER="bentley" ;;
  *"prom"*) SEC_ANSWER="nobody" ;;
  *)        SEC_ANSWER="chicago" ;;
esac
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-security-step2" \
  -H "Content-Type: application/json" \
  -d "{\"stepToken\":\"$SEC_STEP\",\"answer\":\"$SEC_ANSWER\"}" > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Security Question flow: login-security + cookie auth"
else
  fail "Security Question flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Popup flow - CSRF + cookie
echo "--- Popup Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-popup" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Popup flow: login-popup + cookie auth"
else
  fail "Popup flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Interactive flow - mocked CAPTCHA
echo "--- Interactive Flow ---"
CSRF=$(curl -s "$BASE_URL/api/csrf" | jq -r .token)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" -X POST "$BASE_URL/api/login-interactive" \
  -H "Content-Type: application/json" \
  -H "x-csrf-token: $CSRF" \
  -d '{"username":"test","password":"password","captchaText":"anything"}' > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Interactive flow: login-interactive + cookie auth"
else
  fail "Interactive flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test JWT flow
echo "--- JWT Flow ---"
JWT_RESP=$(curl -s -X POST "$BASE_URL/api/login-jwt" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
JWT_TOKEN=$(echo "$JWT_RESP" | jq -r .token)
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me-jwt" -H "Authorization: Bearer $JWT_TOKEN")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "JWT flow: login-jwt + JWT auth"
else
  fail "JWT flow"
fi

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test API Key flow
echo "--- API Key Flow ---"
APIKEY_RESP=$(curl -s -X POST "$BASE_URL/api/generate-apikey" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
API_KEY=$(echo "$APIKEY_RESP" | jq -r .apiKey)
resp=$(curl -s -w "%{http_code}" "$BASE_URL/api/me-apikey" -H "X-API-Key: $API_KEY")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "API Key flow: generate key + authenticate"
else
  fail "API Key flow"
fi

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Test Magic Link flow
echo "--- Magic Link Flow ---"
ML_RESP=$(curl -s -X POST "$BASE_URL/api/magiclink-request" -H "Content-Type: application/json" -d '{"username":"test","password":"password"}')
ML_TOKEN=$(echo "$ML_RESP" | jq -r .linkToken)
COOKIE_FILE=$(mktemp)
curl -s -c "$COOKIE_FILE" "$BASE_URL/api/magiclink-verify?token=$ML_TOKEN" > /dev/null
resp=$(curl -s -w "%{http_code}" -b "$COOKIE_FILE" "$BASE_URL/api/me")
if echo "$resp" | grep -q '"authenticated":true'; then
  pass "Magic Link flow: request + verify + cookie auth"
else
  fail "Magic Link flow"
fi
rm -f "$COOKIE_FILE"

# Reset
curl -s -X POST "$BASE_URL/api/reset" -H "Content-Type: application/json" -d '{"confirmation":"reset-all-sessions"}' > /dev/null

# Summary
echo ""
echo "=== Summary ==="
echo -e "Passed: ${GREEN}$pass${NC}"
echo -e "Failed: ${RED}$fail${NC}"

if [ $fail -eq 0 ]; then
  echo -e "\n${GREEN}All flow tests passed!${NC}"
  exit 0
else
  echo -e "\n${RED}Some flow tests failed!${NC}"
  exit 1
fi
