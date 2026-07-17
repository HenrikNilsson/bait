import { Router } from "express"
import { authLimiter } from "../middleware/rateLimit.js"
import { validateCredentials } from "../middleware/auth.js"
import { generateToken, addToken } from "../middleware/auth.js"
import { setSessionCookie } from "../helpers/cookie.js"
import { createTokenStore, generateToken as genStepToken } from "../helpers/token.js"
import { success, error, htmlTemplate } from "../helpers/response.js"

const router = Router()
const stepTokens = createTokenStore(5 * 60 * 1000)

const SECURITY_QUESTIONS = [
  { question: "What city were you born in?", answer: "chicago" },
  { question: "What make was your first car?", answer: "bentley" },
  { question: "Who did you take to the prom?", answer: "nobody" }
]

router.post("/api/login-security-step1", authLimiter, (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return error(res, "missing username or password", 400)
  }

  if (!validateCredentials(username, password)) {
    return error(res, "invalid credentials", 401)
  }

  const stepToken = genStepToken("security")
  const question = SECURITY_QUESTIONS[Math.floor(Math.random() * SECURITY_QUESTIONS.length)]

  stepTokens.set(stepToken, {
    username,
    step: "security",
    questionIndex: SECURITY_QUESTIONS.indexOf(question)
  })

  return success(res, { stepToken, question: question.question })
})

router.post("/api/login-security-step2", authLimiter, (req, res) => {
  const { stepToken, answer } = req.body

  if (!stepToken || !answer) {
    return error(res, "missing step token or answer", 400)
  }

  const stepData = stepTokens.get(stepToken)
  if (!stepData || stepData.step !== "security") {
    return error(res, "invalid step token", 400)
  }

  stepTokens.del(stepToken)

  const correctAnswer = SECURITY_QUESTIONS[stepData.questionIndex].answer
  if (answer.toLowerCase().trim() !== correctAnswer) {
    return error(res, "incorrect answer", 401)
  }

  const token = generateToken(stepData.username)
  addToken(token)
  setSessionCookie(res, token)

  return success(res, { user: stepData.username })
})

router.get("/security-question", (req, res) => {
  const content = `
    <p>Answer a security question after password</p>
    <div class="info-box">
      <strong>Possible Questions:</strong><br>
      &bull; What city were you born in? (Chicago)<br>
      &bull; What make was your first car? (Bentley)<br>
      &bull; Who did you take to the prom? (Nobody)
    </div>
    <form id="step1">
      <div class="form-group">
        <input id="username" placeholder="Username">
      </div>
      <div class="form-group">
        <input id="password" type="password" placeholder="Password">
      </div>
      <button type="submit" class="btn-primary">Next</button>
    </form>
    <form id="step2" class="hidden fade-in">
      <p><strong id="question-text"></strong></p>
      <div class="form-group">
        <input id="answer" placeholder="Your answer">
      </div>
      <button type="submit" class="btn-primary">Submit</button>
    </form>
  `
  const script = `<script src="/js/securityQuestionClient.js"></script>`
  res.send(htmlTemplate("Security Question Challenge", content, script))
})

export default router
