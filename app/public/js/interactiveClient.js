document.querySelector("#login").addEventListener("submit", async e => {
  e.preventDefault()

  const username = document.querySelector("#username").value
  const password = document.querySelector("#password").value
  const captchaText = document.querySelector("#captcha-input").value

  try {
    const csrfRes = await fetch("/api/csrf")
    const { token: csrfToken } = await csrfRes.json()

    const res = await fetch("/api/login-interactive", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken
      },
      body: JSON.stringify({ username, password, captchaText })
    })

    if (res.ok) {
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("interactive")) { __c.push("interactive"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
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
