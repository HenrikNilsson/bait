import { Router } from "express"
import crypto from "crypto"
import { authLimiter } from "../middleware/rateLimit.js"
import { validateCredentials } from "../middleware/auth.js"
import { generateToken, addToken } from "../middleware/auth.js"
import { setSessionCookie } from "../helpers/cookie.js"
import { createTokenStore } from "../helpers/token.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()
const magicLinks = createTokenStore(15 * 60 * 1000)

router.post("/api/magiclink-request", authLimiter, (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const linkToken = crypto.randomBytes(32).toString("hex")
  magicLinks.set(linkToken, { username, used: false })

  const verifyUrl = `/api/magiclink-verify?token=${linkToken}`

  return success(res, {
    message: "Magic link generated (simulated - no email sent)",
    linkToken,
    verifyUrl,
    note: "In production, this would be emailed to the user"
  })
})

router.get("/api/magiclink-verify", (req, res) => {
  const { token } = req.query

  if (!token) {
    return error(res, "missing token parameter", 400)
  }

  const linkData = magicLinks.get(token)
  if (!linkData) {
    return error(res, "invalid or expired magic link", 401)
  }

  if (linkData.used) {
    return error(res, "magic link has already been used", 401)
  }

  linkData.used = true

  const sessionToken = generateToken(linkData.username)
  addToken(sessionToken)
  setSessionCookie(res, sessionToken)

  return success(res, { user: linkData.username, message: "Authenticated via magic link" })
})

router.get("/magiclink", (req, res) => {
  const content = `
    <p>Magic link authentication - passwordless login via email link</p>
    <form id="request-link">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <button type="submit" class="btn-primary">Request Magic Link</button>
    </form>
    <div id="result"></div>
    <p class="mt-2">Simulated flow: request link, then verify to login</p>
  `
  const script = `<script src="/js/magicLinkClient.js"></script>`
  res.send(htmlTemplate("Magic Link Authentication", content, script))
})

export default router
