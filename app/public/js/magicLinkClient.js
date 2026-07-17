document.getElementById("request-link").addEventListener("submit", async (e) => {
  e.preventDefault()
  const username = document.getElementById("username").value
  const password = document.getElementById("password").value
  const result = document.getElementById("result")

  try {
    const resp = await fetch("/api/magiclink-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
    const data = await resp.json()

    if (data.success) {
      result.innerHTML = '<div class="info-box success"><p>Magic link generated!</p></div>'
      result.innerHTML += '<div style="margin-top:12px;"><button class="btn-primary" onclick="verifyLink(\'' + data.linkToken + '\')">Verify & Login</button></div>'
    } else {
      result.innerHTML = '<div class="info-box warning"><p>Error: ' + data.error + '</p></div>'
    }
  } catch (err) {
    result.innerHTML = '<div class="info-box warning"><p>Request failed: ' + err.message + '</p></div>'
  }
})

window.verifyLink = async function(token) {
  try {
    const resp = await fetch("/api/magiclink-verify?token=" + token)
    const data = await resp.json()
    if (data.success) {
      const __c = JSON.parse(localStorage.getItem("bait_completed_flows") || "[]")
      if (!__c.includes("magicLink")) { __c.push("magicLink"); localStorage.setItem("bait_completed_flows", JSON.stringify(__c)) }
      localStorage.setItem("bait_auth_source", "cookie")
      window.location.href = "/dashboard"
    } else {
      alert("Verify failed: " + data.error)
    }
  } catch (err) {
    alert("Verify failed: " + err.message)
  }
}
