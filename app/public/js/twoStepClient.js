let csrfToken = null
let username = ""
let step = 1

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

document.querySelector("#login").addEventListener("submit", async e => {
  e.preventDefault()

  if (step === 1) {
    username = document.querySelector("#username").value
    if (!username) {
      alert("Please enter a username")
      return
    }
    document.querySelector("#step1-fields").classList.add("hidden")
    document.querySelector("#step2-fields").classList.remove("hidden")
    step = 2
    return
  }

  const password = document.querySelector("#password").value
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
      if (!__c.includes("twoStep")) { __c.push("twoStep"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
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