document.querySelector("#login").addEventListener("submit", async e => {
  e.preventDefault()

  const username = document.querySelector("#username").value
  const password = document.querySelector("#password").value

  const credentials = btoa(`${username}:${password}`)

  try {
    const res = await fetch("/api/http-auth", {
      headers: {
        "Authorization": `Basic ${credentials}`
      }
    })

    if (res.ok) {
      const data = await res.json()
      localStorage.setItem("auth_token", data.token)
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("httpAuth")) { __c.push("httpAuth"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
      localStorage.setItem("bait_auth_source", "localStorage")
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
