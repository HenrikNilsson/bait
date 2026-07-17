let currentApiKey = null

document.getElementById("generate").addEventListener("submit", async (e) => {
  e.preventDefault()
  const username = document.getElementById("username").value
  const password = document.getElementById("password").value
  const result = document.getElementById("result")

  try {
    const resp = await fetch("/api/generate-apikey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    })
    const data = await resp.json()

    if (data.success) {
      currentApiKey = data.apiKey
      result.innerHTML = '<div class="info-box success"><p>API Key generated!</p></div>'
      result.innerHTML += '<div class="form-group"><label>Your API Key:</label><code style="display:block;padding:12px;background:#f0ebe4;border-radius:8px;word-break:break-all;">' + data.apiKey + '</code></div>'
      result.innerHTML += '<div class="row mt-2"><button class="btn-primary" onclick="testApiKey()">Test API Key</button><button class="btn-secondary" onclick="proceedToDashboard()">Go to Dashboard</button></div>'
    } else {
      result.innerHTML = '<div class="info-box warning"><p>Error: ' + data.error + '</p></div>'
    }
  } catch (err) {
    result.innerHTML = '<div class="info-box warning"><p>Request failed: ' + err.message + '</p></div>'
  }
})

window.proceedToDashboard = function() {
  localStorage.setItem("auth_token", currentApiKey || "apikey-auth")
  localStorage.setItem("bait_auth_source", "localStorage")
  window.location.href = "/dashboard"
}

window.testApiKey = async function() {
  const result = document.getElementById("result")
  try {
    const resp = await fetch("/api/me-apikey", {
      headers: { "X-API-Key": currentApiKey }
    })
    const data = await resp.json()
    result.innerHTML += '<div class="info-box success"><p>Auth check: ' + JSON.stringify(data) + '</p></div>'
  } catch (err) {
    result.innerHTML += '<div class="info-box warning"><p>Test failed: ' + err.message + '</p></div>'
  }
}

window.revokeApiKey = async function() {
  const result = document.getElementById("result")
  try {
    const resp = await fetch("/api/revoke-apikey", {
      method: "POST",
      headers: { "X-API-Key": currentApiKey }
    })
    const data = await resp.json()
    result.innerHTML += '<div class="info-box"><p>Revoke: ' + JSON.stringify(data) + '</p></div>'
    currentApiKey = null
  } catch (err) {
    result.innerHTML += '<div class="info-box warning"><p>Revoke failed: ' + err.message + '</p></div>'
  }
}
