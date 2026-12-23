
import mongoose from "mongoose";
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

        // Check required fields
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

        const business = await Business.create({
            owner: req.user._id,
            businessName,
            category,
            description,
            businessType,
            address,
            contactNumber
        });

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


// GET LOGGED-IN USER'S ACTIVE BUSINESSES
export const getMyBusiness = async (req, res) => {
    try {
        const businesses = await Business.find({
            owner: req.user._id,
            isActive: true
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


// GET SINGLE BUSINESS
export const getBusinessById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const business = await Business.findOne({
            _id: id,
            owner: req.user._id,
            isActive: true
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found."
            });
        }

        return res.status(200).json({
            success: true,
            business
        });

    } catch (error) {
        console.error("Get Single Business Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch business."
        });
    }
};


// UPDATE BUSINESS
export const updateBusiness = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const business = await Business.findOne({
            _id: id,
            owner: req.user._id,
            isActive: true
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const allowedFields = [
            "businessName",
            "category",
            "description",
            "businessType",
            "address",
            "contactNumber"
        ];

        allowedFields.forEach((field) => {
            if (field === "address" && req.body.address) {
                business.address = {
                    ...business.address.toObject(),
                    ...req.body.address
                };
            } else if (req.body[field] !== undefined) {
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


// DEACTIVATE BUSINESS (SOFT DELETE)
export const deleteBusiness = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const business = await Business.findOne({
            _id: id,
            owner: req.user._id,
            isActive: true
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or already deactivated."
            });
        }

        business.isActive = false;
        await business.save();

        return res.status(200).json({
            success: true,
            message: "Business deactivated successfully."
        });

    } catch (error) {
        console.error("Deactivate Business Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to deactivate business."
        });
    }
};


// GET PENDING BUSINESS VERIFICATIONS (ADMIN)
export const getPendingBusinesses = async (req, res) => {
    try {
        const businesses = await Business.find({
            verificationStatus: "Pending",
            isActive: true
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


// VERIFY OR REJECT BUSINESS (ADMIN)
export const updateBusinessVerification = async (req, res) => {
    try {
        const { id } = req.params;
        const { verificationStatus } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        if (!["Verified", "Rejected"].includes(verificationStatus)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Verified or Rejected."
            });
        }

        const business = await Business.findOne({
            _id: id,
            isActive: true
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Active business not found."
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

 
// GET ALL BUSINESSES (ADMIN)
export const getAllBusinesses = async (req, res) => {
    try {
        const businesses = await Business.find()
            .populate("owner", "name email phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: businesses.length,
            businesses
        });

    } catch (error) {
        console.error("Get All Businesses Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch all businesses."
        });
    }
};
