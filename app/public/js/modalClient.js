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

const modal = document.getElementById("modal")
const openBtn = document.getElementById("open-modal")

openBtn.addEventListener("click", () => {
  modal.classList.remove("hidden")
})

modal.querySelector(".close").addEventListener("click", () => {
  modal.classList.add("hidden")
})

modal.addEventListener("click", e => {
  if (e.target === modal.querySelector(".modal-overlay")) {
    modal.classList.add("hidden")
  }
})

document.querySelector("#login").addEventListener("submit", async e => {
  e.preventDefault()

  const username = document.querySelector("#username").value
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
      if (!__c.includes("modal")) { __c.push("modal"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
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
