localStorage.removeItem("auth_token")

document.getElementById("login").addEventListener("submit", async (e) => {
  e.preventDefault()
  const username = document.getElementById("username").value
  const password = document.getElementById("password").value

  try {
    const resp = await fetch("/api/login-jwt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
    const data = await resp.json()

    if (data.success) {
      localStorage.setItem("auth_token", data.token)
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("jwt")) { __c.push("jwt"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
      localStorage.setItem("bait_auth_source", "localStorage")
      window.location.href = "/dashboard"
    } else {
      alert("Error: " + data.error)
    }
  } catch (err) {
    alert("Request failed: " + err.message)
  }
})
