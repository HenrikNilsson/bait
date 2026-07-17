import { escapeHtml } from "./token.js"

export function success(res, data = {}, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    ...data
  })
}

export function error(res, message, statusCode = 400) {
  return res.status(statusCode).json({
    success: false,
    error: message
  })
}

export function unauthorized(res, message = "Unauthorized") {
  return error(res, message, 401)
}

export function forbidden(res, message = "Forbidden") {
  return error(res, message, 403)
}

export function notFound(res, message = "Not found") {
  return error(res, message, 404)
}

export function htmlTemplate(title, content = "", script = "") {
  const escapedTitle = escapeHtml(title)
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapedTitle} - BAIT</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="container">
    <div class="card fade-in">
      <h1>${escapedTitle}</h1>
      ${content}
      <div class="credentials-box">
        <strong>Test credentials:</strong> <code>test</code> / <code>password</code>
      </div>
    </div>
    <div class="footer">
      <a href="/">Back to BAIT</a>
    </div>
  </div>
  ${script}
</body>
</html>`
}
