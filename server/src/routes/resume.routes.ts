import { NextFunction, Request, Response, Router } from "express";
import multer from "multer";
import { uploadPDF } from "../config/multer";
import { deleteResume, getResume, uploadResume } from "../controllers/resume.controller";
import { verifyJWT } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createResumeSchema } from "../validators/resume.validator";

const router = Router()

const handleMulterError = (err: any, req: Request, res: Response, next: NextFunction) => {
    if(err instanceof multer.MulterError) {
        // Multer specific errors
        if(err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ success: false, message: "File too large. Maximum 5MB allowed." })
        }
        return res.status(400).json({ success: false, message: err.message })
    }

    if(err) {
        // Our custom fileFilter error — "Only PDF files are allowed"
        return res.status(400).json({ success: false, message: err.message })
    }

    next()
}


router.post('/upload', verifyJWT, uploadPDF.single('resume'), handleMulterError, validate(createResumeSchema), uploadResume)
router.get('/', verifyJWT, getResume)
router.delete('/:resumeId', verifyJWT, deleteResume)

export default router