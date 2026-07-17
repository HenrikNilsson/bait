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

const userField = `user_${Math.random().toString(36).slice(2)}`
const passField = `pass_${Math.random().toString(36).slice(2)}`

const form = document.querySelector("#login")

form.innerHTML = `
<input name="${userField}" placeholder="Username">
<input name="${passField}" type="password" placeholder="Password">
<button type="submit" class="btn-primary">Login</button>
`

form.addEventListener("submit", async e => {
  e.preventDefault()

  const username = form.querySelector(`[name="${userField}"]`).value
  const password = form.querySelector(`[name="${passField}"]`).value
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
      if (!__c.includes("randomNames")) { __c.push("randomNames"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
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