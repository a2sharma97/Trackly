import { Router } from "express";
import { createApplication, deleteApplication, getApplicationById, getApplications, getStats, updateApplication } from "../controllers/application.controller";
import { verifyJWT } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createApplicationSchema, updateApplicationSchema } from "../validators/application.validator";

const router = Router()

router.post('/create', verifyJWT, validate(createApplicationSchema), createApplication)
router.get('/get-application', verifyJWT, getApplications)
router.get('/get-application/:applicationId', verifyJWT, getApplicationById)
router.patch('/update/:applicationId', verifyJWT, validate(updateApplicationSchema), updateApplication)
router.delete('/delete/:applicationId', verifyJWT, deleteApplication)
router.get('/stats', verifyJWT, getStats)

export default router