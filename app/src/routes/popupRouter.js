import { Router } from "express"
import { authLimiter } from "../middleware/rateLimit.js"
import { csrfMiddleware } from "../middleware/csrf.js"
import { validateCredentials } from "../middleware/auth.js"
import { generateToken, addToken } from "../middleware/auth.js"
import { setSessionCookie } from "../helpers/cookie.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()

router.post("/api/login-popup", authLimiter, csrfMiddleware, (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const token = generateToken(username)
  addToken(token)
  setSessionCookie(res, token)

  return success(res, { user: username })
})

router.get("/new-window", (req, res) => {
  const content = `
    <p>Click the button to open login in a new window</p>
    <button id="open-login" class="btn-primary">Log In</button>
  `
  const script = `<script src="/js/popupClient.js"></script>`
  res.send(htmlTemplate("New Window Challenge", content, script))
})

router.get("/new-window-form", (req, res) => {
  const form = `
    <form id="login">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <button type="submit" class="btn-primary">Login</button>
    </form>
  `
  const script = `
    <script>
      let csrfToken = null
      async function getCsrf() {
        if (csrfToken) return csrfToken
        const r = await fetch("/api/csrf")
        const d = await r.json()
        csrfToken = d.token
        return csrfToken
      }

      document.querySelector("#login").addEventListener("submit", async e => {
        e.preventDefault()
        const username = document.querySelector("#username").value
        const password = document.querySelector("#password").value

        const res = await fetch("/api/login-popup", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": await getCsrf()
          },
          body: JSON.stringify({ username, password })
        })

        if (res.ok) {
          if (window.opener) {
            window.opener.postMessage("login-success", "*")
          }
          window.close()
        } else {
          const data = await res.json()
          alert("Login failed: " + (data.error || "Unknown error"))
        }
      })
    </script>
  `
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Popup Login - BAIT</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="container" style="padding:20px;">
    <div class="card fade-in" style="margin:0;">
      ${form}
    </div>
  </div>
  ${script}
</body>
</html>`)
})

export default router
