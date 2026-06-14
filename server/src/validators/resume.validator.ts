import { z } from 'zod'

export const createResumeSchema = z.object({
        label: z.string()
            .min(1, "Label is required")
            .max(50, "Label cannot exceed 50 characters")
            .trim()
})

export type CreateResumeInput = z.infer<typeof createResumeSchema>