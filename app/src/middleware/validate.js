export function validateBody(requiredFields) {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ error: "Invalid request body" })
    }

    for (const field of requiredFields) {
      if (req.body[field] === undefined || req.body[field] === null) {
        return res.status(400).json({ error: `Missing required field: ${field}` })
      }
    }

    next()
  }
}

export function validateLoginBody(req, res, next) {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: "missing username or password" })
  }

  next()
}

export default {
  validateBody,
  validateLoginBody
}
