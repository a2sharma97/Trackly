import { Request, Response } from "express";
import prisma from "../db/prisma";
import { deleteFromCloudinary, uploadToCloudinary } from "../utils/upload.utils";

export const uploadResume = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        const {label} = req.body
       
        if(!req.file) {
            return res.status(400).json({success: false, message: "No file uploaded"})
        }

        console.log("req.file", req.file)
        console.log("req.body", req.body)

        const resumeCount = await prisma.resume.count({
            where: {userId}
        })

        if(resumeCount >= 10) {
            return res.status(400).json({
                success: false,
                message: "Maximum 10 resumes allowed. Delete old ones first."
            })
        }

        const url = await uploadToCloudinary(req.file.buffer, 'resumes' )
        const resume = await prisma.resume.create({
            data: {
                label,
                userId,
                url
            },
        })

        return res.status(201).json({success: true, message: "Resume uploaded successfully", data: resume})

    } catch (error) {
        console.error("UPLOAD_RESUME_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const getResume = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }
        const resumes = await prisma.resume.findMany({
            where: {userId},
            include:{
                applications:{
                    select: {
                        id: true,
                        company: true,
                        role: true,
                        status: true
                    }
                },
                _count: {
                    select: {applications: true}
                }
            },
            orderBy: {createdAt: 'desc'}
        })

        return res.status(200).json({success: true, 
            message:  resumes.length === 0 ? "No resume found" : "Resume fetched successfully", data: resumes})
    } catch (error) {
        console.error("GET_RESUME_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const deleteResume = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
         if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        const resumeId = parseInt(req.params.resumeId as string)

        if(isNaN(resumeId)) {
            return res.status(400).json({success: false, message: "Invalid ID"})
        }

        const resume = await prisma.resume.findUnique({
            where: {id: resumeId}
        })

        if(!resume) {
            return res.status(404).json({success: false, message: "Resume not found"})
        }

        if(resume.userId !== userId) {
            return res.status(403).json({success: false, message: "Access denied"})
        }

        await deleteFromCloudinary(resume.url)

        await prisma.resume.delete({
            where: {id: resumeId}
        })

        return res.status(200).json({success: true, message: "Resume deleted successfully"})
    } catch (error) {
        console.error("DELETE_RESUME_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}