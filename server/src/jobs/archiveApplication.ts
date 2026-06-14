import cron from 'node-cron'
import prisma from '../db/prisma'


export const startArchiveJob = () => {

    runArchiveJob()

    cron.schedule('0 0 * * *', runArchiveJob)
    
    console.log('Archive job scheduled')
}

const runArchiveJob = async () => {
    try {
            console.log("Running archive job...")

            const thirtyDaysAgo = new Date()
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

            const result = await prisma.jobApplication.updateMany({
                where: {
                    archived: false,
                    updatedAt: {
                        lt: thirtyDaysAgo //lt = less than
                    }
                },
                data: {
                    archived: true
                }
            })

            console.log(`Archived ${result.count} applications`)

        } catch (error) {
            console.error("ARCHIVE_JOB_ERROR", error)
        }
}