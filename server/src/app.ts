import dotenv from 'dotenv'
dotenv.config({
    path: './.env'
})

import cookieParser from 'cookie-parser'
import cors from 'cors'
import type { Application, NextFunction, Request, Response } from 'express'
import express from 'express'
import { startArchiveJob } from './jobs/archiveApplication'
import applicationRouter from './routes/application.routes'
import authRouter from './routes/auth.routes'
import resumeRouter from './routes/resume.routes'
import skillRouter from './routes/skill.routes'

const app: Application = express()

const PORT = process.env.PORT || 3000

const allowedOrigins = [
     'http://localhost:5173',
    'http://localhost:3000',
    process.env.CLIENT_URL || ''
].filter(Boolean)

app.use(cors({
    origin: (origin, callback) => {
        if(!origin) return callback(null, true)
        
        if(allowedOrigins.includes(origin)) {
            return callback(null, true)
        } else {
            callback(new Error(`CORS blocked: ${origin}`))
        }
    },
    credentials: true
}))

app.use(express.json({limit: '100kb'}))
app.use(cookieParser())


// Routes


app.use("/api/auth", authRouter)
app.use("/api/applications", applicationRouter)
app.use("/api/resumes", resumeRouter)
app.use('/api/skills', skillRouter)

// Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error("UNHANDLED_ERROR",err)
    return res.status(500).json({success: false, message: "Internal Server Error"})
})

startArchiveJob()

// Server start
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
