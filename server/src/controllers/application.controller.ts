import { Request, Response } from "express"
import prisma from "../db/prisma"

export const createApplication = async (req: Request, res: Response) => {
    try {
        const user = req.user
        const {company, role, status, notes, jobUrl, salary, location, appliedAt, resumeId} = req.body

        if(!user) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        if(resumeId) {
            const resume = await prisma.resume.findUnique({
                where: {id: resumeId}
            })

            if(!resume) {
                return res.status(404).json({success: false, message: "Resume not found"})
            }

            if(resume.userId !== user.id) {
                return res.status(403).json({success: false, message: "This resume does not belong to you"})
            }
        }

       const application = await prisma.jobApplication.create({
        data: {
            company,
            role,
            status,
            notes,
            jobUrl,
            salary,
            location,
            appliedAt,
            userId: user.id,
            resumeId: resumeId || undefined
        },
        include: {
            resume: {
                select: { id: true, label: true, url: true}
            }
        }
       })

       return res.status(201).json({success: true, message: "Application created successfully", data: application})

    } catch (error) {
        console.error("CREATE_APPLICATION_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const getApplications = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        const {status, archived, search} = req.query

        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

    // Build filter dynamically
    const where : any = {userId}

    if(status) {
        where.status = status
    }

    if(archived !== undefined) {
        where.archived = archived === 'true'
    }

    if(search) {
        where.OR = [
            {company: {contains: search as string, mode: 'insensitive'}},
            {role: {contains: search as string, mode: 'insensitive'}}
        ]
    }
        
        const applications = await prisma.jobApplication.findMany({
           where,
           include: {
            resume : {
                select: {id: true, label: true, url: true}
            }
           },
           orderBy: {createdAt: 'desc'}
        })
        

        return res.status(200).json({success: true, message:
            applications.length === 0 ? "No application found" : "Application fetched successfully", 
            data: applications
        })

    } catch (error) {
        console.error("GET_APPLICATION_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const getApplicationById = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized user"})
        }

        const applicationId = parseInt(req.params.applicationId as string)

        if(isNaN(applicationId)) {
            return res.status(400).json({success: false, message: "Invalid application ID"})
        }
        
        const application = await prisma.jobApplication.findUnique({
            where: {id: applicationId},
            include: {
                resume: {
                    select: {id: true, label: true, url: true}
                }
            }
        })

        if(!application) {
            return res.status(404).json({success:false, message: "Application not found"})
        }

        if(application.userId !== userId) {
            return res.status(403).json({success: false, message: "Access denied"})
        }

        return res.status(200).json({success: true, message: "Application found", data: application})

    } catch (error) {
        console.error("GET_APPLICATION_BY_ID_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const updateApplication = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }
        const {company, role, status, notes, jobUrl, salary, location, resumeId, archived} = req.body
        const applicationId = parseInt(req.params.applicationId as string)

        if(isNaN(applicationId)) {
            return res.status(400).json({success: false, message: "Invalid application ID"})
        }

        const application = await prisma.jobApplication.findUnique({
            where: {id: applicationId}
        })

        if(!application) {
            return res.status(404).json({success: false, message: "Application not found"})
        }

        if(application.userId !== userId) {
            return res.status(403).json({success: false, message: "Access denied"})
        }

        if(resumeId) {
            const resume = await prisma.resume.findUnique({
                where: {id: resumeId}
            })

            if(!resume) {
                return res.status(404).json({success: false, message: "Resume not found"})
            }

            if(resume.userId !== userId) {
                return res.status(403).json({success: false, message: "This resume does not belong to you"})
            }
        }

        const updated = await prisma.jobApplication.update({
            where: {id: applicationId},
            data: {
                company,
                role,
                status,
                notes,
                jobUrl,
                salary,
                location,
                resumeId: resumeId || undefined,
                archived: typeof archived === 'boolean'? archived: undefined
            },
            include: {
                resume: {
                    select: {id: true, label: true, url: true}
                }
            }
        })

        return res.status(200).json({success: true, message: "Application updated successfully", data: updated})

    } catch (error) {
        console.error("UPDATE_APPLICATION_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const deleteApplication = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id 
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        const applicationId = parseInt(req.params.applicationId as string)

        if(isNaN(applicationId)) {
            return res.status(400).json({success: false, message: "Invalid application ID"})
        }

        const application = await prisma.jobApplication.findUnique({
            where: {id: applicationId}
        })

        if(!application) {
            return res.status(404).json({success: false, message: "Application not found"})
        }

        if(application.userId !== userId) {
            return res.status(403).json({success: false, message: "Access denied"})
        }

        await prisma.jobApplication.delete({
            where: {id: applicationId}
        })

        return res.status(200).json({success: true, message: "Application deleted successfully"})
        
    } catch (error) {
        console.error("DELETE_APPLICATION_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const getStats = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        const [total, bystatus, archived] = await Promise.all([
            prisma.jobApplication.count({
                where: {userId}
            }),
            prisma.jobApplication.groupBy({
                by: ['status'],
                where: {userId},
                _count: {status: true}
            }),
            prisma.jobApplication.count({
                where: {userId, archived: true}
            })
        ])
  
        const statusCounts = {
            APPLIED: 0,
            INTERVIEW: 0,
            OFFER: 0,
            REJECTED: 0,
            WITHDRAWN: 0
        }

        bystatus.forEach(item => {
            statusCounts[item.status] = item._count.status
        })      

        return res.status(200).json({success: true, message:"Stats fetched successfully",
             data: {
                total,
                archived,
                active: total - archived,
                bystatus: statusCounts
             }})

    } catch (error) {
     console.error("GET_STATS_ERROR", error)
     return res.status(500).json({success: false, message: "Internal Server Error"})   
    }
}