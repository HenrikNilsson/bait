document.querySelector("#login").addEventListener("submit", async e => {

  e.preventDefault()

  const username = document.querySelector("#username").value
  const password = document.querySelector("#password").value

  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })

    if (!res.ok) {
      const data = await res.json()
      alert("Login failed: " + (data.error || "Unknown error"))
      return
    }

    const data = await res.json()

    sessionStorage.setItem("auth_token", data.token)

    const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
    if (!__c.includes("sessionStorage")) { __c.push("sessionStorage"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
    localStorage.setItem("bait_auth_source", "sessionStorage")
    window.location.href = "/dashboard"
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
  }
})

async function logout() {
  const token = sessionStorage.getItem("auth_token")

  try {
    const res = await fetch("/api/logout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ token })
    })

    if (res.ok) {
      sessionStorage.removeItem("auth_token")
      window.location.href = "/"
    }
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
  }
}