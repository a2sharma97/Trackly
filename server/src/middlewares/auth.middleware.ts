import { NextFunction, Request, Response } from "express";
import jwt from 'jsonwebtoken';
import prisma from "../db/prisma";

export const verifyJWT = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.cookies?.token || req.headers.authorization?.replace("Bearer ", "")

        if(!token) {
            return res.status(401).json({success: false, message: "No token provided"})
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!) as {id: number}

        const user = await prisma.user.findUnique({where: {id: decodedToken?.id},
        select: {
            id: true,
            fullName: true,
            email: true,
            profilePicUrl: true,
            resumeUrl: true,
            createdAt: true,
            updatedAt: true
        }})

        if(!user) {
            return res.status(401).json({success: false, message: "Invalid token"})
        }

        req.user = user
        next()
    } catch (error) {
        return res.status(401).json({success: false, message: "Invalid or expired token"})
    }
}