import { Request, Response } from "express";
import prisma from "../db/prisma";
import { comparePassword, genearateRandomToken, generateAccessToken, generateRefreshToken, hashPassword, verifyRefreshToken } from "../utils/auth.utils";
import { sendPasswordResetEmail } from "../utils/email.utils";

 const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' as const : 'lax' as const
        }


export const register = async (req: Request, res: Response) => {
    try {
        const {fullName, email, password} = req.body
        
        const isUserExists = await prisma.user.findUnique({
            where: {email}
        })

        if(isUserExists) {
            return res.status(409).json({success: false, message: "User already exists"})
        }

        const hashedPassword = await hashPassword(password)

        await prisma.user.create({
            data: { fullName, email, password: hashedPassword}
        })

        return res.status(201).json({success: true, message: "User created successfully"})

    } catch (error) {
        console.error("REGISTER_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const login = async (req: Request, res: Response) => {
    try {
        const {email, password} = req.body
       
        const user = await prisma.user.findUnique({
            where: {email}
        }) 

        if(!user) {
            return res.status(401).json({success: false, message: "Invalid email or password"})
        }

        const ispasswordCorrect = await comparePassword(password, user.password)
        if(!ispasswordCorrect) {
            return res.status(401).json({success: false, message: "Invalid password"})
        }
        const accessToken = generateAccessToken(user.id)
        const refreshToken = generateRefreshToken(user.id)

       await prisma.user.update({
        where: {id: user.id},
        data: {refreshToken}
       })

        return res
        .status(200)
        .cookie("token", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json({success: true, message: "Logged In successfully"})

    } catch (error) {
        console.error("LOGIN_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const logout = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        await prisma.user.update({
            where: {id: userId},
            data: {
                refreshToken: null
            }
        })
        return res
        .status(200)
        .clearCookie("token", cookieOptions)
        .clearCookie('refreshToken', cookieOptions)
        .json({success: true, message: "Logged out successfully"})
    } catch (error) {
        console.error("LOGOUT_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const getMe = async (req: Request, res: Response) => {
    try {
        const user = req.user

        if(!user) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }
        
        return res.status(200).json({success: true, message: "User fetched successfully", data: user})
    } catch (error) {
        console.error("GET_ME_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const changePassword = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        const {currentPassword, newPassword} = req.body

        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        const user = await prisma.user.findUnique({
            where: {id: userId},
            select: {
                id: true,
                password: true
            }
        })
        if(!user) {
            return res.status(404).json({success: false, message: "User not found"})
        }
        const ispasswordCorrect = await comparePassword(currentPassword, user.password)
        if(!ispasswordCorrect) {
            return res.status(401).json({success: false, message: "Current password is incorrect"})
        }

        const isSamePassword = await comparePassword(newPassword, user.password)
        if(isSamePassword) {
            return res.status(400).json({success: false, message: "New password cannot be same as current password"})
        }

        const hashedPassword = await hashPassword(newPassword)
        await prisma.user.update({
            where: {id: userId},
            data: {password: hashedPassword}
        })

        return res.status(200).json({success: true, message: "Password changed successfully"})

    } catch (error) {
        console.error("CHANGE_PASSWORD_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const forgotPassword = async (req: Request, res: Response) => {
    try {
        const {email} = req.body

        const user = await prisma.user.findUnique({
            where: {email}
        })
        if(!user) {
            return res.status(200).json({
                success: true, 
                message: "If this email exists, a reset link has been sent"
            })
        }

        const resetToken = genearateRandomToken()
        const expiry = new Date(Date.now() + 15 * 60 * 1000)

        await prisma.user.update({
            where: {id: user.id},
            data: {
                passwordResetToken: resetToken,
                passwordResetExpiry: expiry
            }
        })

        await sendPasswordResetEmail(email, resetToken)

        return res.status(200).json({
            success: true, 
            message: "If this email exists, a reset link has been sent"
        })

    } catch (error) {
        console.error("FORGOT_PASSWORD_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const resetPassword = async (req: Request, res: Response) => {
    try {
        const {token, newPassword} = req.body
        
        const user = await prisma.user.findUnique({
            where: {passwordResetToken: token},
            select: {
                id: true,
                password: true,
                passwordResetExpiry: true
            }
        })

        if(!user) {
            return res.status(404).json({success: false, message: "Invalid reset token"})
        }

        if(!user.passwordResetExpiry || user?.passwordResetExpiry < new Date()) {
            return res.status(400).json({success: false, message: "Reset token has expired"})
        }

        const isSamePassword = await comparePassword(newPassword, user.password) 

        if(isSamePassword) {
            return res.status(400).json({
                success: false,
                message: "New password cannot be same as previous password"
            })
        }

        const hashedPassword = await hashPassword(newPassword)

        await prisma.user.update({
            where: {id: user.id},
            data: {
                password: hashedPassword,
                passwordResetToken: null,
                passwordResetExpiry: null
            }
        })

        return res.status(200).json({success: true, message: "Password reset successfully"})

    } catch (error) {
        console.error("RESET_PASSWORD_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const refreshAccessToken = async (req: Request, res: Response) => {
    try {
        const incomingRefreshToken = req.cookies?.refreshToken

        if(!incomingRefreshToken) {
            return res.status(401).json({success: false, message: "No refresh token provided"})
        }

        const decoded = verifyRefreshToken(incomingRefreshToken)

        const user = await prisma.user.findUnique({
            where: {id: decoded.id},
            select: {id: true, refreshToken: true}
        })
        
        if(!user) {
            return res.status(401).json({success: false, message: "Invalid refresh token"})
        }

        if(user.refreshToken !== incomingRefreshToken) {
            return res.status(401).json({success: false, message: "Refresh token mismatch"})
        }

        const newAccessToken = generateAccessToken(user.id)

        return res
            .status(200)
            .cookie("token", newAccessToken, cookieOptions)
            .json({success: true, message: "Access token refreshed successfully"})


    } catch (error) {
        return res.status(401).json({success: false, message: "Invalid or expired refresh token"})
    }
}