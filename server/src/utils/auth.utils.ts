import bcrypt from 'bcrypt'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'

export const hashPassword = async (password: string) : Promise<string> => {
    return await bcrypt.hash(password, 10)
}

export const comparePassword = async (password: string, hashedPassword: string) : Promise<boolean> => {
    return await bcrypt.compare(password, hashedPassword)
}

export const generateAccessToken = (userId: number): string => {
    return jwt.sign(
        {id: userId},
        process.env.ACCESS_TOKEN_SECRET!,
        {expiresIn: (process.env.ACCESS_TOKEN_EXPIRY || '1d') as any}
    )
}

export const generateRefreshToken = (userId: number): string => {
    return jwt.sign(
        {id: userId},
        process.env.REFRESH_TOKEN_SECRET!,
        {expiresIn: (process.env.REFRESH_TOKEN_EXPIRY || '7d') as any}
    )
}

export const genearateRandomToken = (): string => {
    return crypto.randomBytes(32).toString('hex')
}

export const verifyRefreshToken = (token: string) : {id: number} => {
    return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET!) as {id: number}
}