const FLOW_CATEGORIES = [
  {
    title: "Simple Direct Form",
    flows: [
      { id: "basic", name: "Basic" },
      { id: "ajax", name: "Ajax" },
      { id: "csrf", name: "CSRF" },
      { id: "sessionStorage", name: "Session Storage" },
      { id: "simple", name: "Simple Form" },
      { id: "complex", name: "Complex Form" }
    ]
  },
  {
    title: "Modified DOM / Anti-Automation",
    flows: [
      { id: "dynamic", name: "Dynamic" },
      { id: "twoStep", name: "Two Step" },
      { id: "modal", name: "Modal" },
      { id: "shadow", name: "Shadow DOM" },
      { id: "honeypot", name: "Honeypot" },
      { id: "randomNames", name: "Random Names" }
    ]
  },
  {
    title: "Indirect / Cross-Context",
    flows: [
      { id: "iframe", name: "Iframe" },
      { id: "embeddedLogin", name: "Embedded Login" },
      { id: "redirectChain", name: "Redirect Chain" },
      { id: "popup", name: "New Window" }
    ]
  },
  {
    title: "Non-Password Auth",
    flows: [
      { id: "email", name: "Email" },
      { id: "httpAuth", name: "HTTP Basic" },
      { id: "jwt", name: "JWT" },
      { id: "apiKey", name: "API Key" },
      { id: "magicLink", name: "Magic Link" }
    ]
  },
  {
    title: "Server-Side Challenges",
    flows: [
      { id: "delay", name: "Delayed Login" },
      { id: "ocr", name: "OCR Challenge" },
      { id: "securityQuestion", name: "Security Question" },
      { id: "interactive", name: "Interactive Auth" }
    ]
  }
]

const TOTAL_FLOWS = 24

function parseJwt(token) {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return null
    return JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")))
  } catch {
    return null
  }
}

function formatUnixTimestamp(seconds) {
  return new Date(seconds * 1000).toLocaleString()
}

function timeAgo(seconds) {
  const diff = Math.floor(Date.now() / 1000) - seconds
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

function truncateToken(token) {
  if (token.length <= 40) return token
  return token.substring(0, 20) + "\u2026" + token.substring(token.length - 12)
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {})
}

function renderSourceRow(name, storageKey, active, token) {
  let detail = ""
  let tokenDisplay = ""
  let copyBtn = ""

  if (storageKey === "cookie") {
    tokenDisplay = "session_id \u2014 httpOnly"
    detail = active
      ? '<div class="source-detail">Confirmed active via server</div>'
      : '<div class="source-detail">Not set</div>'
  } else if (active && token) {
    const jwt = parseJwt(token)
    if (jwt) {
      let claims = `JWT \u2014 sub: ${jwt.sub || "-"}`
      if (jwt.iat) claims += `, iat: ${timeAgo(jwt.iat)}`
      if (jwt.exp) claims += `, exp: ${formatUnixTimestamp(jwt.exp)}`
      detail = `<div class="source-detail">${claims}</div>`
    } else if (token.startsWith("loginlab_")) {
      detail = '<div class="source-detail">API key</div>'
    }
    tokenDisplay = truncateToken(token)
    copyBtn = `<button class="btn-small btn-secondary" onclick="copyToClipboard('${token.replace(/'/g, "\\'")}')">Copy</button>`
  } else {
    tokenDisplay = "\u2014"
  }

  const statusClass = active ? "active" : "empty"
  const statusLabel = active ? "Active" : "Empty"

  return `
    <div class="source-row ${statusClass}">
      <div class="source-header">
        <span class="source-name">${name}</span>
        <span class="source-status ${statusClass}">${statusLabel}</span>
      </div>
      <div class="source-token">
        <code class="source-token-value">${tokenDisplay}</code>
        ${copyBtn}
      </div>
      ${detail}
    </div>`
}

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
  } catch {
    return []
  }
}

function renderProgress() {
  const completed = loadProgress()
  const container = document.getElementById("flow-progress")
  const counter = document.getElementById("progress-counter")
  counter.textContent = `${completed.length}/${TOTAL_FLOWS} completed`

  let html = ""
  for (const cat of FLOW_CATEGORIES) {
    html += `<div class="progress-category">`
    html += `<div class="progress-category-title">${cat.title}</div>`
    html += `<div class="progress-flows">`
    for (const flow of cat.flows) {
      const done = completed.includes(flow.id)
      html += `<div class="flow-item ${done ? "completed" : ""}">`
      html += `<span class="flow-check">${done ? "\u2713" : "\u25CB"}</span>`
      html += `<span class="flow-name">${flow.name}</span>`
      html += `</div>`
    }
    html += `</div></div>`
  }
  container.innerHTML = html
}

window.resetProgress = function() {
  localStorage.removeItem("bait_completed_flows")
  renderProgress()
}

async function checkAuth() {
  const authCheckEl = document.getElementById("auth-check")
  const dashboardContentEl = document.getElementById("dashboard-content")
  const authStateEl = document.getElementById("auth-state")

  const source = localStorage.getItem("bait_auth_source")

  if (source === "cookie") {
    try {
      const res = await fetch("/api/me", { credentials: "include" })
      if (!res.ok) { window.location.href = "/"; return }
    } catch { window.location.href = "/"; return }
    authCheckEl.style.display = "none"
    dashboardContentEl.style.display = "block"
    authStateEl.innerHTML = renderSourceRow("Cookie (`session_id`)", "cookie", true, null)

  } else if (source === "localStorage") {
    const token = localStorage.getItem("auth_token")
    if (!token) { window.location.href = "/"; return }
    authCheckEl.style.display = "none"
    dashboardContentEl.style.display = "block"
    authStateEl.innerHTML = renderSourceRow("localStorage (`auth_token`)", "localStorage", true, token)

  } else if (source === "sessionStorage") {
    const token = sessionStorage.getItem("auth_token")
    if (!token) { window.location.href = "/"; return }
    authCheckEl.style.display = "none"
    dashboardContentEl.style.display = "block"
    authStateEl.innerHTML = renderSourceRow("sessionStorage (`auth_token`)", "sessionStorage", true, token)

  } else {
    window.location.href = "/"
    return
  }

  renderProgress()
}

async function logout() {
  const token = localStorage.getItem("auth_token") || sessionStorage.getItem("auth_token")

  localStorage.removeItem("auth_token")
  sessionStorage.removeItem("auth_token")

  try {
    await fetch("/api/logout", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: token ? JSON.stringify({ token }) : JSON.stringify({})
    })
    window.location.href = "/"
  } catch {
    alert("Network error")
  }
}

async function resetAll() {
  try {
    await fetch("/api/reset", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmation: "reset-all-sessions" })
    })
    localStorage.removeItem("auth_token")
    localStorage.removeItem("bait_auth_source")
    sessionStorage.removeItem("auth_token")
    window.location.href = "/"
  } catch {
    alert("Network error")
  }
}

checkAuth()
