import authRouter from "./authRouter.js"
import simpleRouter from "./simpleRouter.js"
import complexRouter from "./complexRouter.js"
import httpAuthRouter from "./httpAuthRouter.js"
import delayRouter from "./delayRouter.js"
import ocrRouter from "./ocrRouter.js"
import securityQuestionRouter from "./securityQuestionRouter.js"
import popupRouter from "./popupRouter.js"
import interactiveRouter from "./interactiveRouter.js"
import jwtRouter from "./jwtRouter.js"
import apiKeyRouter from "./apiKeyRouter.js"
import magicLinkRouter from "./magicLinkRouter.js"

export function mountRoutes(app) {
  app.use(authRouter)
  app.use(simpleRouter)
  app.use(complexRouter)
  app.use(httpAuthRouter)
  app.use(delayRouter)
  app.use(ocrRouter)
  app.use(securityQuestionRouter)
  app.use(popupRouter)
  app.use(interactiveRouter)
  app.use(jwtRouter)
  app.use(apiKeyRouter)
  app.use(magicLinkRouter)
}
