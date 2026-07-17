import { Router } from "express"
import crypto from "crypto"
import { authLimiter } from "../middleware/rateLimit.js"
import { csrfMiddleware } from "../middleware/csrf.js"
import { validateCredentials } from "../middleware/auth.js"
import { generateToken, addToken } from "../middleware/auth.js"
import { setSessionCookie } from "../helpers/cookie.js"
import { createTokenStore } from "../helpers/token.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()
const captchaStore = createTokenStore(5 * 60 * 1000)

function generateCaptcha() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"
  let text = ""
  for (let i = 0; i < 4; i++) {
    text += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return text
}

router.get("/api/ocr-captcha", (req, res) => {
  const text = generateCaptcha()
  const id = crypto.randomBytes(16).toString("hex")

  captchaStore.set(id, text.toLowerCase())

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40">
    <rect width="120" height="40" fill="#f0f0f0"/>
    <text x="60" y="28" font-family="monospace" font-size="24" fill="#333" text-anchor="middle" transform="rotate(${Math.random() * 10 - 5} 60 28)">${text}</text>
    <line x1="10" y1="15" x2="110" y2="25" stroke="#999" stroke-width="1"/>
    <line x1="20" y1="35" x2="100" y2="5" stroke="#999" stroke-width="1"/>
  </svg>`

  return res.json({
    id,
    image: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
  })
})

router.post("/api/login-ocr", authLimiter, csrfMiddleware, (req, res) => {
  const { username, password, captchaText, captchaId } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!captchaText || !captchaId) {
    return error(res, "missing captcha", 400)
  }

  const storedCaptcha = captchaStore.get(captchaId)
  if (!storedCaptcha) {
    return error(res, "invalid or expired captcha", 400)
  }

  captchaStore.del(captchaId)

  if (captchaText.toLowerCase().trim() !== storedCaptcha) {
    return error(res, "incorrect captcha", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const token = generateToken(username)
  addToken(token)
  setSessionCookie(res, token)

  return success(res, { user: username })
})

router.get("/ocr", (req, res) => {
  const content = `
    <p>Enter the text from the captcha image</p>
    <form id="login">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <div class="form-group">
        <div class="captcha-container">
          <img id="captcha-img" src="" alt="Captcha">
          <button type="button" id="refresh-captcha" class="btn-secondary">Refresh</button>
        </div>
      </div>
      <div class="form-group">
        <input id="captcha" placeholder="Enter captcha text">
      </div>
      <button type="submit" class="btn-primary">Login</button>
    </form>
  `
  const script = `<script src="/js/ocrClient.js"></script>`
  res.send(htmlTemplate("OCR Challenge", content, script))
})

export default router
