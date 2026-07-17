document.querySelector("#open-login").addEventListener("click", () => {
  window.open("/new-window-form", "loginWindow", "width=400,height=300")
})

window.addEventListener("message", e => {
  if (e.data === "login-success") {
    const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
    if (!__c.includes("popup")) { __c.push("popup"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
    localStorage.setItem("bait_auth_source", "cookie")
    window.location.href = "/dashboard"
  }
})

async function logout() {
  try {
    const res = await fetch("/api/logout", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({})
    })

    if (res.ok) {
      window.location.href = "/"
    }
  } catch (e) {
    console.error("Network error:", e)
    alert("Network error")
  }
}
