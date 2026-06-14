import { z } from 'zod'

export const registerSchema = z.object({
    fullName: z.string()
        .min(2, "Full name must be at least 2 characters")
        .max(50, "Full name cannot exceed 50 characters")
        .trim(),

    email: z.email({error: "Invalid email format"})
        .trim()
        .toLowerCase(),

    password: z.string()
        .trim()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")
})

export const loginSchema = z.object({
    email: z.email({error: "Invalid email format"})
        .trim()
        .toLowerCase(),

    password: z.string()
        .min(1, "Password is required")
        .trim()
})

export const changePasswordSchema = z.object({
    currentPassword: z.string()
        .min(1, "Current password is required")
        .trim(),

    newPassword: z.string()
        .trim()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number")
        .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")
})

export const forgotPasswordSchema = z.object({
    email: z.email({error: "Invalid email format."})
        .trim()
        .toLowerCase()
})

export const resetPasswordSchema = z.object({
    token: z.string().min(1, "Reset token is required"),
    newPassword: z.string()
        .trim()
        .min(8, "Password must contain at least 8 characters")
        .regex(/[A-Z]/, "Must contain at least one uppercase letter")
        .regex(/[0-9]/, "Must contain at least one number")
        .regex(/[^A-Za-z0-9]/, "Must contain at least one special character")
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type forgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type resetPasswordInput = z.infer<typeof resetPasswordSchema>