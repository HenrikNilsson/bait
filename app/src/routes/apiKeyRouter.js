import { Router } from "express"
import crypto from "crypto"
import { authLimiter } from "../middleware/rateLimit.js"
import { validateCredentials } from "../middleware/auth.js"
import { createTokenStore } from "../helpers/token.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()
const apiKeys = createTokenStore(24 * 60 * 60 * 1000)

function generateApiKey() {
  return `loginlab_${crypto.randomBytes(32).toString("hex")}`
}

router.post("/api/generate-apikey", authLimiter, (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const apiKey = generateApiKey()
  apiKeys.set(apiKey, { username, createdAt: Date.now() })

  return success(res, { apiKey, message: "Store this key securely - it cannot be retrieved later" })
})

router.get("/api/me-apikey", (req, res) => {
  const apiKey = req.headers["x-api-key"]

  if (!apiKey) {
    return error(res, "missing X-API-Key header", 401)
  }

  const keyData = apiKeys.get(apiKey)
  if (!keyData) {
    return error(res, "invalid or expired API key", 401)
  }

  return success(res, {
    authenticated: true,
    user: keyData.username
  })
})

router.post("/api/revoke-apikey", (req, res) => {
  const apiKey = req.headers["x-api-key"]

  if (!apiKey) {
    return error(res, "missing X-API-Key header", 401)
  }

  const keyData = apiKeys.get(apiKey)
  if (!keyData) {
    return error(res, "invalid API key", 401)
  }

  apiKeys.del(apiKey)
  return success(res, { message: "API key revoked successfully" })
})

router.get("/apikey", (req, res) => {
  const content = `
    <p>API Key authentication - generate a key, then use it via X-API-Key header</p>
    <form id="generate">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <button type="submit" class="btn-primary">Generate API Key</button>
    </form>
    <div id="result"></div>
    <p class="mt-2">After generating a key, use it:</p>
    <pre><code>curl -H "X-API-Key: YOUR_KEY" http://localhost:3000/api/me-apikey</code></pre>
  `
  const script = `<script src="/js/apiKeyClient.js"></script>`
  res.send(htmlTemplate("API Key Authentication", content, script))
})

export default router
