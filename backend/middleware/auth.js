import jwt from "jsonwebtoken"

const SECRET = process.env.JWT_SECRET || "change-this-secret"

// Create a signed JWT containing the user's id and username
export function signToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), username: user.username },
    SECRET,
    { expiresIn: "7d" }
  )
}

// Express middleware — verifies the Bearer token and attaches req.user
export function requireAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Not authenticated" })
  }

  const token = header.split(" ")[1]

  try {
    const decoded = jwt.verify(token, SECRET)
    req.user = decoded // { userId, username, iat, exp }
    next()
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" })
  }
}
