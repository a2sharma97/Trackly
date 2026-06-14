
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                fullName: string;
                email: string;
                profilePicUrl: string | null;
                resumeUrl: string | null;
                createdAt: Date;
                updatedAt: Date;
            }
            file?: import('multer').Express.Multer.File
        }
    }
}

export { };

