import { z } from 'zod'

export const addSkillSchema = z.object({
    name: z.string()
        .min(1, "Skill name is required")
        .max(50, "Skill name cannot exceed 50 characters")
        .trim()
})

export type AddSkillInput = z.infer<typeof addSkillSchema>