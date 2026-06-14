import { z } from 'zod'

export const createApplicationSchema = z.object({
        company: z.string().min(1, "Comapany name is required").trim(),
        role: z.string().min(1, "Role is required").trim(),
        status: z.enum(['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN']).default('APPLIED'),
        notes: z.string().trim().optional(),
        jobUrl: z.url("Invalid URL format").optional(),
        salary: z.string().trim().optional(),
        location: z.string().trim().optional(),
        resumeId: z.number().int().positive().optional(),
        appliedAt: z.iso.date().optional()
})

export const updateApplicationSchema = z.object({
    company: z.string().min(1).trim().optional(),
    role: z.string().min(1).trim().optional(),
    status: z.enum(['APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN']).optional(),
    notes: z.string().trim().optional(),
    jobUrl: z.url("Invalid URL format").optional(),
    salary: z.string().trim().optional(),
    location: z.string().trim().optional(),
    resumeId: z.number().int().positive().optional(),
    archived: z.boolean().optional()
})

export type CreateApplicationInput = z.infer<typeof createApplicationSchema>
export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema> 