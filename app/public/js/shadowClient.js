let csrfToken = null

async function getCsrf() {
  if (csrfToken) return csrfToken
  try {
    const res = await fetch("/api/csrf")
    const data = await res.json()
    csrfToken = data.token
    return csrfToken
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
    return null
  }
}

const host = document.querySelector("#shadow-host")
const root = host.attachShadow({ mode: "open" })

root.innerHTML = `
  <link rel="stylesheet" href="/styles.css">
  <form id="login">
    <input id="username" placeholder="Username" class="shadow-input">
    <input id="password" type="password" placeholder="Password" class="shadow-input">
    <button type="submit" class="btn-primary">Login</button>
  </form>
`

root.querySelector("#login").addEventListener("submit", async e => {
  e.preventDefault()

  const username = root.querySelector("#username").value
  const password = root.querySelector("#password").value
  const token = await getCsrf()

  try {
    const res = await fetch("/api/login-cookie", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": token
      },
      body: JSON.stringify({ username, password })
    })

    if (res.ok) {
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("shadow")) { __c.push("shadow"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
      localStorage.setItem("bait_auth_source", "cookie")
      window.location.href = "/dashboard"
    } else {
      const data = await res.json()
      alert("Login failed: " + (data.error || "Unknown error"))
    }
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
  }
})