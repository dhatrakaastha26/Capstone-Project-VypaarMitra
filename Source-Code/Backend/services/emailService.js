import nodemailer from "nodemailer";

export const isEmailConfigured = () =>
    Boolean(process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD);

const createTransporter = () => {
    if (!isEmailConfigured()) {
        throw new Error("Email credentials are missing in .env");
    }

    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_APP_PASSWORD
        }
    });
};

export const sendPasswordResetEmail = async (
    email,
    resetUrl,
    expiresMinutes = 30
) => {
    try {
        const transporter = createTransporter();

        await transporter.sendMail({
            from: `"Vyapaar Mitra" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Reset Your Password - Vyapaar Mitra",
            text: `You requested a password reset for your Vyapaar Mitra account. Open this link within ${expiresMinutes} minutes to set a new password:\n\n${resetUrl}\n\nThis link can only be used once. If you did not request this, please ignore this email.`,
            html: `
                <h2>Vyapaar Mitra - Password Reset</h2>
                <p>You requested to reset your password.</p>
                <p>This link is valid for <strong>${expiresMinutes} minutes</strong> and can only be used once.</p>
                <p><a href="${resetUrl}">Reset Password</a></p>
                <p>If you did not request this, please ignore this email.</p>
            `
        });

    } catch (error) {
        console.error("Password Reset Email Error:", error.message);
        throw new Error("Unable to send password reset email.");
    }
};

// Legacy OTP helper preserved for compatibility
const sendOtpEmail = async (email, otp) => {
    try {
        const transporter = createTransporter();

        await transporter.sendMail({
            from: `"Vyapaar Mitra" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Password Reset OTP - Vyapaar Mitra",
            text: `Your password reset OTP is ${otp}. It is valid for 10 minutes. Do not share this OTP with anyone.`,
            html: `
                <h2>Vyapaar Mitra - Password Reset</h2>
                <p>You requested to reset your password.</p>
                <h1>${otp}</h1>
                <p>This OTP is valid for 10 minutes.</p>
                <p>Do not share this OTP with anyone.</p>
                <p>If you did not request this, please ignore this email.</p>
            `
        });

    } catch (error) {
        console.error("Email Sending Error:", error.message);
        throw new Error("Unable to send OTP email.");
    }
};

export default sendOtpEmail;
