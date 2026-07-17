import crypto from "crypto"

const tokenStores = new Map()

export function generateToken(prefix = "token", length = 32) {
  const randomBytes = crypto.randomBytes(length).toString("hex")
  return `${prefix}_${randomBytes}`
}

export function createTokenStore(ttlMs = 5 * 60 * 1000) {
  const store = new Map()

  function set(key, value) {
    store.set(key, { value, createdAt: Date.now() })
  }

  function get(key) {
    const entry = store.get(key)
    if (!entry) return null

    if (Date.now() - entry.createdAt > ttlMs) {
      store.delete(key)
      return null
    }

    return entry.value
  }

  function del(key) {
    store.delete(key)
  }

  function clear() {
    store.clear()
  }

  function cleanup() {
    const now = Date.now()
    for (const [key, entry] of store) {
      if (now - entry.createdAt > ttlMs) {
        store.delete(key)
      }
    }
  }

  return { set, get, del, clear, cleanup }
}

export function escapeHtml(str) {
  if (typeof str !== "string") return ""
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
}

export function sanitizeRouteName(name) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "")
}


