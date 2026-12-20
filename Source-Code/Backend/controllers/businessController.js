
import Business from "../models/Business.js";

// REGISTER BUSINESS
export const registerBusiness = async (req, res) => {
    try {
        const {
            businessName,
            category,
            description,
            businessType,
            address,
            contactNumber
        } = req.body;

        // 1. Check required fields
        if (
            !businessName ||
            !category ||
            !businessType ||
            !address?.village ||
            !address?.taluka ||
            !address?.district ||
            !address?.pincode ||
            !contactNumber
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required business details."
            });
        }

        // 2. Create business
        const business = await Business.create({
            owner: req.user._id,
            businessName,
            category,
            description,
            businessType,
            address,
            contactNumber
        });

        // 3. Send response
        return res.status(201).json({
            success: true,
            message: "Business registered successfully!",
            business
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Business Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong while registering your business."
        });
    }
};

// GET LOGGED-IN USER'S BUSINESSES
export const getMyBusiness = async (req, res) => {
    try {
        const businesses = await Business.find({
            owner: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: businesses.length,
            businesses
        });

    } catch (error) {
        console.error("Get Business Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch business details."
        });
    }
};

// UPDATE BUSINESS
export const updateBusiness = async (req, res) => {
    try {
        const { id } = req.params;

        // Find business belonging to logged-in user
        const business = await Business.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        // Fields allowed to be updated by customer
        const allowedFields = [
            "businessName",
            "category",
            "description",
            "businessType",
            "address",
            "contactNumber"
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                business[field] = req.body[field];
            }
        });

        await business.save();

        return res.status(200).json({
            success: true,
            message: "Business updated successfully!",
            business
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Update Business Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update business."
        });
    }
};

// DELETE BUSINESS
export const deleteBusiness = async (req, res) => {
    try {
        const { id } = req.params;

        const business = await Business.findOneAndDelete({
            _id: id,
            owner: req.user._id
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Business deleted successfully."
        });

    } catch (error) {
        console.error("Delete Business Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete business."
        });
    }
};

import mongoose from "mongoose";

// GET PENDING BUSINESS VERIFICATIONS
export const getPendingBusinesses = async (req, res) => {
    try {
        const businesses = await Business.find({
            verificationStatus: "Pending"
        })
        .populate("owner", "name email phone")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: businesses.length,
            businesses
        });

    } catch (error) {
        console.error("Pending Businesses Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch pending businesses."
        });
    }
};


// VERIFY OR REJECT BUSINESS
export const updateBusinessVerification = async (req, res) => {
    try {
        const { id } = req.params;
        const { verificationStatus } = req.body;

        // Validate business ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        // Allow only these two admin decisions
        if (!["Verified", "Rejected"].includes(verificationStatus)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Verified or Rejected."
            });
        }

        const business = await Business.findById(id);

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found."
            });
        }

        business.verificationStatus = verificationStatus;

        await business.save();

        return res.status(200).json({
            success: true,
            message: `Business ${verificationStatus.toLowerCase()} successfully.`,
            business
        });

    } catch (error) {
        console.error("Business Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update business verification."
        });
    }
};
