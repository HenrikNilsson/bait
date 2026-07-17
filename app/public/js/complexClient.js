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

document.querySelector("#login").addEventListener("submit", async e => {
  e.preventDefault()

  const username = document.querySelector("#username").value
  const password = document.querySelector("#password").value
  const action = document.querySelector("#action").value
  const agree = document.querySelector("#agree").checked

  if (action !== "login") {
    alert("Please select 'Please Log Me In' from the dropdown")
    return
  }

  if (!agree) {
    alert("Please check the 'I love form manipulation' checkbox")
    return
  }

  const token = await getCsrf()

  try {
    const res = await fetch("/api/login-complex", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": token
      },
      body: JSON.stringify({ username, password, action, agree })
    })

    if (res.ok) {
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("complex")) { __c.push("complex"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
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
