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

const form = document.querySelector("#login")
const captchaImg = document.querySelector("#captcha-img")
let captchaId = null

async function loadCaptcha() {
  try {
    const res = await fetch("/api/ocr-captcha")
    const data = await res.json()
    captchaImg.src = data.image
    captchaId = data.id
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
  }
}

loadCaptcha()

document.querySelector("#refresh-captcha")?.addEventListener("click", loadCaptcha)

form.addEventListener("submit", async e => {
  e.preventDefault()

  const username = document.querySelector("#username").value
  const password = document.querySelector("#password").value
  const captchaText = document.querySelector("#captcha").value

  const token = await getCsrf()

  try {
    const res = await fetch("/api/login-ocr", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "x-csrf-token": csrfToken
      },
      body: JSON.stringify({ username, password, captchaText, captchaId })
    })

    if (res.ok) {
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("ocr")) { __c.push("ocr"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
      localStorage.setItem("bait_auth_source", "cookie")
      window.location.href = "/dashboard"
    } else {
      const data = await res.json()
      alert("Login failed: " + (data.error || "Unknown error"))
      loadCaptcha()
    }
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
  }
})
