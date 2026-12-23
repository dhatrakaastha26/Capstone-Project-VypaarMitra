
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [2, "Name must contain at least 2 characters"],
            maxlength: [50, "Name cannot exceed 50 characters"],
            match: [
                /^[a-zA-Z\s.'-]+$/,
                "Name can contain only letters, spaces and basic punctuation"
            ]
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: [254, "Email is too long"],
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Please enter a valid email address"
            ]
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must contain at least 8 characters"],
            maxlength: [128, "Password cannot exceed 128 characters"],
            select: false
        },

        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true,
            match: [
                /^[6-9]\d{9}$/,
                "Please enter a valid 10-digit Indian mobile number"
            ]
        },

        role: {
            type: String,
            enum: {
                values: ["customer", "admin"],
                message: "Invalid user role"
            },
            default: "customer"
        },

        isActive: {
            type: Boolean,
            default: true
        },

        savedSchemes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Scheme"
            }
        ]

    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;
