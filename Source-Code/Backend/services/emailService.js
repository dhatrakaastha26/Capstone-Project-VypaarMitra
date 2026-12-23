
import nodemailer from "nodemailer";

const sendOtpEmail = async (email, otp) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
            throw new Error("Email credentials are missing in .env");
        }

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_APP_PASSWORD
            }
        });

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

        console.log("OTP email sent successfully.");

    } catch (error) {
        console.error("Email Sending Error:", error.message);
        throw new Error("Unable to send OTP email.");
    }
};

export default sendOtpEmail;
