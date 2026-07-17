document.querySelector("#login").addEventListener("submit", async e => {
  e.preventDefault()

  const username = document.querySelector("#username").value
  const password = document.querySelector("#password").value

  try {
    const res = await fetch("/api/login-simple", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    })

    if (res.ok) {
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("simple")) { __c.push("simple"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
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

async function logout() {
  try {
    const res = await fetch("/api/logout", {
      method: "POST",
      credentials: "include"
    })

    if (res.ok) {
      window.location.href = "/"
    }
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
  }
}