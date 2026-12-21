
import mongoose from "mongoose";

const businessSchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        businessName: {
            type: String,
            required: [true, "Business name is required"],
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        category: {
            type: String,
            required: [true, "Business category is required"],
            trim: true
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500
        },

        businessType: {
            type: String,
            enum: ["Retail", "Wholesale", "Manufacturing", "Service", "Other"],
            required: true
        },

        address: {
            village: {
                type: String,
                required: true,
                trim: true
            },
            taluka: {
                type: String,
                required: true,
                trim: true
            },
            district: {
                type: String,
                required: true,
                trim: true
            },
            state: {
                type: String,
                default: "Maharashtra"
            },
            pincode: {
                type: String,
                required: true,
                match: [/^[0-9]{6}$/, "Enter a valid 6-digit PIN code"]
            }
        },

        contactNumber: {
            type: String,
            required: true,
            match: [/^[6-9]\d{9}$/, "Enter a valid mobile number"]
        },

        verificationStatus: {
            type: String,
            enum: ["Pending", "Verified", "Rejected"],
            default: "Pending"
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Business = mongoose.model("Business", businessSchema);

export default Business;
