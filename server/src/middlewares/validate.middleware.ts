import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";

export const validate = (schema: ZodType) => {
    return(req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body)

        if(!result.success) {
             const errors = result.error.issues.map(err => ({
                field: err.path.join('.'),
                message: err.message
            }))

            return res.status(400).json({
                success: false,
                message: "Validation failed",
                errors
            })
        }
        req.body = result.data
        next()
    }
}