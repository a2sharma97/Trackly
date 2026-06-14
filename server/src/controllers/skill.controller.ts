import { Request, Response } from "express";
import prisma from "../db/prisma";

export const addSkill = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        const {name} = req.body

        const skillExists = await prisma.skill.findFirst({
            where: {
                userId,
                name: {
                    equals: name,
                    mode: 'insensitive'
                }
            },                        
        })

        if(skillExists) {
            return res.status(409).json({success: false, message: "Skill already exists for this user"})
        }

        const skill = await prisma.skill.create({
            data:{
                name,
                userId
            }
        })

        return res.status(201).json({success: true, message: "Skill added successfully", data: skill})

    } catch (error) {
        console.error("ADD_SKILL_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const getSkills = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        const skills = await prisma.skill.findMany({
            where: {userId},
            orderBy: {createdAt: 'desc'}
        })

        return res.status(200).json({success: true, 
            message: skills.length === 0 
            ? "Skills not found"
            : "Skills fetched successfully",
            data: skills
        })
    } catch (error) {
        console.error("GET_SKILLS_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}

export const deleteSkill = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id
        if(!userId) {
            return res.status(401).json({success: false, message: "Unauthorized access"})
        }

        const skillId = parseInt(req.params.skillId as string)

        if(isNaN(skillId)) {
            return res.status(400).json({success: false, message: "Invalid ID"})
        }

        const skill = await prisma.skill.findUnique({
            where: {id: skillId}
        })

        if(!skill) {
            return res.status(404).json({success: false, message: "Skill not found"})
        }

        if(skill?.userId !== userId) {
            return res.status(403).json({success: false, message: "Access denied"})
        }

        await prisma.skill.delete({
            where: {id: skillId}
        })

        return res.status(200).json({success: true, message: "Skill deleted successfully"})

    } catch (error) {
        console.error("DELETE_SKILL_ERROR", error)
        return res.status(500).json({success: false, message: "Internal Server Error"})
    }
}