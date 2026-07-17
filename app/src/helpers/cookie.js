export function setSessionCookie(res, token) {
  const maxAge = parseInt(process.env.REMEMBER_ME_TTL_MS) || 30 * 24 * 60 * 60 * 1000

  res.cookie("session_id", token, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    secure: false,
    maxAge: maxAge
  })
}

export function clearSessionCookie(res) {
  res.clearCookie("session_id", { path: "/" })
}


