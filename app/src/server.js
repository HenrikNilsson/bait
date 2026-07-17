import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import path from "path"
import fs from "fs"
import helmet from "helmet"
import morgan from "morgan"
import "dotenv/config"

import { generalLimiter } from "./middleware/rateLimit.js"
import { cleanupCsrfTokens } from "./middleware/csrf.js"
import { cleanupExpiredTokens } from "./middleware/auth.js"
import { escapeHtml, sanitizeRouteName } from "./helpers/token.js"
import { mountRoutes } from "./routes/index.js"

const app = express()

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}))
app.use(morgan("combined"))
app.use(express.json({ limit: "100kb" }))
app.use(cookieParser())

// CORS
app.use(cors({
  origin: true,
  credentials: true
}))

// Rate limiting
app.use("/api/", generalLimiter)

// Mount route handlers
mountRoutes(app)

// Static files
app.use(express.static(path.join(process.cwd(), "./public")))
app.use("/js", express.static(path.join(process.cwd(), "./public/js")))

// Dashboard
app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(process.cwd(), "./public", "dashboard.html"))
})

// Intermediate redirect
app.get("/intermediate", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Intermediate Redirect - BAIT</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="container">
    <div class="card fade-in">
      <h1>Redirecting...</h1>
      <p>This page will redirect to dashboard in 800ms.</p>
    </div>
  </div>
  <script src="/js/intermediateClient.js"></script>
</body>
</html>`)
})

// API Endpoints reference page
app.get("/api-endpoints", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>API Endpoints - BAIT</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="container">
    <div class="card fade-in">
      <h1>API Endpoints</h1>

      <h3>Core Auth</h3>
      <ul>
        <li><code>POST /api/login</code> - Returns bearer token</li>
        <li><code>POST /api/login-cookie</code> - Sets httpOnly cookie (requires CSRF)</li>
        <li><code>POST /api/login-simple</code> - Simple form login (no CSRF)</li>
        <li><code>POST /api/login-complex</code> - Complex form login (dropdown + checkbox)</li>
        <li><code>GET /api/http-auth</code> - HTTP Basic authentication</li>
        <li><code>POST /api/login-delay</code> - Delayed response login (0-5s)</li>
        <li><code>GET /api/ocr-captcha</code> - Generate captcha image</li>
        <li><code>POST /api/login-ocr</code> - Login with captcha</li>
        <li><code>POST /api/login-security-step1</code> - Security question step 1</li>
        <li><code>POST /api/login-security-step2</code> - Security question step 2</li>
        <li><code>POST /api/login-popup</code> - Popup window login</li>
        <li><code>POST /api/login-interactive</code> - Interactive auth (mocked)</li>
      </ul>

      <h3>JWT</h3>
      <ul>
        <li><code>POST /api/login-jwt</code> - Returns JWT token</li>
        <li><code>GET /api/me-jwt</code> - Validate JWT (Bearer header)</li>
      </ul>

      <h3>API Key</h3>
      <ul>
        <li><code>POST /api/generate-apikey</code> - Generate new API key</li>
        <li><code>GET /api/me-apikey</code> - Validate API key (X-API-Key header)</li>
        <li><code>POST /api/revoke-apikey</code> - Revoke API key</li>
      </ul>

      <h3>Magic Link</h3>
      <ul>
        <li><code>POST /api/magiclink-request</code> - Request magic link</li>
        <li><code>GET /api/magiclink-verify?token=</code> - Verify magic link</li>
      </ul>

      <h3>Utility</h3>
      <ul>
        <li><code>POST /api/logout</code> - Clears session cookie</li>
        <li><code>POST /api/reset</code> - Clears all active sessions (requires confirmation)</li>
        <li><code>GET /api/me</code> - Check authentication status</li>
        <li><code>GET /api/csrf</code> - Get CSRF token</li>
        <li><code>GET /health</code> - Health check</li>
      </ul>

      <div class="footer">
        <a href="/">Back to BAIT</a>
      </div>
    </div>
  </div>
</body>
</html>`)
})

// Embedded login
app.get("/embedded-login", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Embedded Login - BAIT</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="container">
    <div class="card fade-in">
      <p class="flow-description">Login form rendered inside an iframe, demonstrating embedded authentication</p>
      <form id="login">
        <div class="form-group">
          <input id="username" placeholder="Username">
        </div>
        <div class="form-group">
          <input id="password" type="password" placeholder="Password">
        </div>
        <button type="submit" class="btn-primary">Login</button>
      </form>
    </div>
  </div>
  <script src="/js/embeddedLoginClient.js"></script>
</body>
</html>`)
})

// Dynamic routes with HTML templates
app.get("/routes/:routeName.html", (req, res) => {
  const routeName = sanitizeRouteName(req.params.routeName)
  const jsFile = path.join(process.cwd(), "./public/js", routeName + "Client.js")

  if (!fs.existsSync(jsFile)) {
    return res.status(404).send(`Route ${escapeHtml(routeName)} not found`)
  }

  const routeInfo = {
    email: {
      title: "Email Verification",
      purpose: "Tests non-password auth using a one-time code instead of username/password",
      content: `<form id="verify">
        <div class="form-group">
          <input id="code" placeholder="Enter verification code">
        </div>
        <button type="submit" class="btn-primary">Verify &amp; Login</button>
      </form>`,
      credentials: '<strong>Code:</strong> <code>123456</code>'
    },
    twoStep: {
      title: "Two Step Login",
      purpose: "Tests multi-step form handling — username first, then password on second screen",
      content: `<form id="login">
        <div id="step1-fields">
          <div class="form-group">
            <input id="username" placeholder="Username">
          </div>
          <button type="submit" class="btn-primary">Continue</button>
        </div>
        <div id="step2-fields" class="hidden">
          <div class="form-group">
            <input id="password" type="password" placeholder="Password">
          </div>
          <button type="submit" class="btn-primary">Login</button>
        </div>
      </form>`
    },
    modal: {
      title: "Modal Login",
      purpose: "Tests form discovery inside a modal overlay that appears on button click",
      content: `<button id="open-modal" class="btn-primary">Open Login</button>
        <div id="modal" class="hidden">
          <div class="modal-overlay"></div>
          <div class="modal-content">
            <button class="close">&times;</button>
            <h3>Login</h3>
            <form id="login">
              <div class="form-group">
                <input id="username" placeholder="Username">
              </div>
              <div class="form-group">
                <input id="password" type="password" placeholder="Password">
              </div>
              <button type="submit" class="btn-primary">Login</button>
            </form>
          </div>
        </div>`
    },
    iframe: {
      title: "Iframe Login",
      purpose: "Tests form discovery inside a nested iframe — requires navigating child document",
      content: `<p>Login form is embedded below via an iframe</p>
        <iframe id="loginFrame" src="" style="width:100%;height:200px;border:1px solid var(--border);border-radius:8px;"></iframe>`
    },
    honeypot: {
      title: "Honeypot Login",
      purpose: "Tests detection of hidden bot-trap fields that should not be filled in",
      content: `<form id="login">
        <div class="form-group">
          <input id="username" placeholder="Username">
        </div>
        <div class="form-group">
          <input id="password" type="password" placeholder="Password">
        </div>
        <div class="hidden">
          <input id="website" name="website" placeholder="Leave empty">
        </div>
        <button type="submit" class="btn-primary">Login</button>
      </form>`
    },
    dynamic: {
      title: "Dynamic Login",
      purpose: "Tests form discovery when the form is injected into the DOM after a delay",
      content: `<div id="form-container">
        <p class="text-muted">Form is being created dynamically...</p>
      </div>`
    },
    randomNames: {
      title: "Random Names Login",
      purpose: "Tests extraction when input field name attributes are randomized on each load",
      content: `<form id="login">
        <p class="text-muted">Input field names are randomized</p>
      </form>`
    },
    shadow: {
      title: "Shadow DOM Login",
      purpose: "Tests form discovery inside Shadow DOM — isolated from the main document tree",
      content: `<p class="text-muted">Login form rendered inside a Shadow DOM, isolating its styles from the parent page</p>
        <div id="shadow-host"></div>`
    }
  }

  const info = routeInfo[routeName]
  const script = `<script src="/js/${routeName}Client.js"></script>`
  const content = info ? info.content : `<form id="login">
    <div class="form-group">
      <input id="username" placeholder="Username">
    </div>
    <div class="form-group">
      <input id="password" type="password" placeholder="Password">
    </div>
    <button type="submit" class="btn-primary">Login</button>
  </form>`
  const displayTitle = info ? info.title : `${routeName} Login`
  const purpose = info && info.purpose
    ? `<p class="flow-description">${info.purpose}</p>`
    : '<p class="flow-description">Tests standard username/password extraction</p>'
  const credentialsBox = info && info.credentials
    ? info.credentials
    : '<strong>Test credentials:</strong> <code>test</code> / <code>password</code>'

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(displayTitle)} - BAIT</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="container">
    <div class="card fade-in">
      <h1>${escapeHtml(displayTitle)}</h1>
      ${purpose}
      ${content}
      <div class="credentials-box">
        ${credentialsBox}
      </div>
    </div>
    <div class="footer">
      <a href="/">Back to BAIT</a>
    </div>
  </div>
  ${script}
</body>
</html>`

  res.send(html)
})

// Catch-all for undefined routes
app.use((req, res) => {
  res.status(404).json({ error: "Not found" })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.message)

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ error: "CORS not allowed" })
  }

  res.status(500).json({ error: "Internal server error" })
})

// Cleanup intervals
setInterval(cleanupExpiredTokens, 5 * 60 * 1000)
setInterval(cleanupCsrfTokens, 5 * 60 * 1000)

// Start server
const PORT = parseInt(process.env.PORT) || 3000

const server = app.listen(PORT, () => {
  console.log(`app listening on ${PORT}`)
})

// Graceful shutdown
function shutdown(signal) {
  console.log(`${signal} received. Starting graceful shutdown...`)
  server.close(() => {
    console.log("Server closed")
    process.exit(0)
  })

  setTimeout(() => {
    console.error("Forced shutdown after timeout")
    process.exit(1)
  }, 10000)
}

process.on("SIGTERM", () => shutdown("SIGTERM"))
process.on("SIGINT", () => shutdown("SIGINT"))
