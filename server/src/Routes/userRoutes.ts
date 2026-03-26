import { Router } from "express";
import { userController } from "../Controllers/userController.js";
import { rateLimit } from "../Middleware/rateLimit.js";
import { AuthMiddleware } from "../Middleware/AuthMiddleware.js";

const userRoute = Router()

userRoute.post('/reg', rateLimit({keyPrefix: 'regUser', limit: 5, windowSec: 60}), userController.regController)
userRoute.post('/auth', rateLimit({keyPrefix: 'authUser', limit: 5, windowSec: 60}), userController.authController)
userRoute.post('/logout', AuthMiddleware,  userController.logoutController)


export default userRoute