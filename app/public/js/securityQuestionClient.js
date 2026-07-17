let stepToken = null

document.querySelector("#step1").addEventListener("submit", async e => {
  e.preventDefault()

  const username = document.querySelector("#username").value
  const password = document.querySelector("#password").value

  try {
    const res = await fetch("/api/login-security-step1", {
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
    stepToken = data.stepToken

    document.querySelector("#step1").style.display = "none"
    document.querySelector("#step2").style.display = "block"
    document.querySelector("#question-text").textContent = data.question
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
  }
})

document.querySelector("#step2").addEventListener("submit", async e => {
  e.preventDefault()

  const answer = document.querySelector("#answer").value

  try {
    const res = await fetch("/api/login-security-step2", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepToken, answer })
    })

    if (res.ok) {
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("securityQuestion")) { __c.push("securityQuestion"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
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