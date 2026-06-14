import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

export const sendPasswordResetEmail = async (
    email: string,
    resetToken: string
) : Promise<void> => {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`

    await transporter.sendMail({
        from: `"Job Tracker" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Password Reset Request",
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Password Reset Request</h2>
                <p>You requested to reset your password for Job Tracker.</p>
                <p>Click the button below to reset your password:</p>
                <a href="${resetUrl}" 
                   style="display: inline-block; padding: 12px 24px; 
                          background-color: #3b82f6; color: white; 
                          text-decoration: none; border-radius: 6px;">
                    Reset Password
                </a>
                <p>This link expires in <strong>15 minutes</strong>.</p>
                <p>If you didn't request this, ignore this email.</p>
            </div>
        `
    })
}