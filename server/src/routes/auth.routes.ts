import { Router } from "express";
import { changePassword, forgotPassword, getMe, login, logout, refreshAccessToken, register, resetPassword } from "../controllers/auth.controller";
import { verifyJWT } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { changePasswordSchema, forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "../validators/auth.validator";

const router = Router()

router.post('/register', validate(registerSchema), register)
router.post('/login', validate(loginSchema), login)
router.get('/me', verifyJWT, getMe)
router.post('/change-password', verifyJWT, validate(changePasswordSchema), changePassword)
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword)
router.post('/reset-password', validate(resetPasswordSchema), resetPassword)
router.post('/refresh', refreshAccessToken)
router.post('/logout', verifyJWT, logout)

export default router