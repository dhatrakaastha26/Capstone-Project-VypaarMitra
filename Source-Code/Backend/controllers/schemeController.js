import Scheme from "../models/Scheme.js";
import Business from "../models/Business.js";
import getRecommendedSchemes from "../services/schemeService.js";
import mongoose from "mongoose";

// GET RECOMMENDED SCHEMES
export const getRecommendedSchemesForUser = async (req, res) => {
    try {
        const business = await Business.findOne({
            owner: req.user._id,
            isActive: true
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "No registered business found."
            });
        }

        const schemes = await getRecommendedSchemes(business);

        return res.status(200).json({
            success: true,
            count: schemes.length,
            schemes
        });

    } catch (error) {
        console.error("Scheme Recommendation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to recommend government schemes."
        });
    }
};

// GET ALL ACTIVE SCHEMES
export const getAllSchemes = async (req, res) => {
    try {
        const schemes = await Scheme.find({ isActive: true });

        return res.status(200).json({
            success: true,
            count: schemes.length,
            schemes
        });

    } catch (error) {
        console.error("Get Schemes Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch schemes."
        });
    }
};

// GET SINGLE SCHEME DETAILS
export const getSchemeById = async (req, res) => {
    try {
        const scheme = await Scheme.findOne({
            _id: req.params.id,
            isActive: true
        });

        if (!scheme) {
            return res.status(404).json({
                success: false,
                message: "Scheme not found."
            });
        }

        return res.status(200).json({
            success: true,
            scheme
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch scheme details."
        });
    }
};
// ADD GOVERNMENT SCHEME (ADMIN ONLY)
export const addScheme = async (req, res) => {
    try {
        const {
            schemeName,
            description,
            benefits,
            eligibility,
            applicableBusinessTypes,
            applicableCategories,
            applicableStates,
            officialWebsite,
            applicationUrl
        } = req.body;

        if (
            !schemeName ||
            !description ||
            !benefits ||
            !officialWebsite
        ) {
            return res.status(400).json({
                success: false,
                message: "Required scheme details are missing."
            });
        }

        const scheme = await Scheme.create({
            schemeName,
            description,
            benefits,
            eligibility,
            applicableBusinessTypes,
            applicableCategories,
            applicableStates,
            officialWebsite,
            applicationUrl
        });

        return res.status(201).json({
            success: true,
            message: "Government scheme added successfully.",
            scheme
        });

    } catch (error) {
        console.error("Add Scheme Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to add government scheme."
        });
    }
};
// UPDATE GOVERNMENT SCHEME (ADMIN ONLY)
export const updateScheme = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
        success: false,
        message: "Invalid scheme ID."
    });
}
        const allowedFields = [
            "schemeName",
            "description",
            "benefits",
            "eligibility",
            "applicableBusinessTypes",
            "applicableCategories",
            "applicableStates",
            "officialWebsite",
            "applicationUrl",
            "isActive"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update."
            });
        }

        const scheme = await Scheme.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!scheme) {
            return res.status(404).json({
                success: false,
                message: "Scheme not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Scheme updated successfully.",
            scheme
        });

    } catch (error) {
        console.error("Update Scheme Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update scheme."
        });
    }
};
// DELETE GOVERNMENT SCHEME (ADMIN ONLY)
export const deleteScheme = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

        const scheme = await Scheme.findByIdAndDelete(req.params.id);

        if (!scheme) {
            return res.status(404).json({
                success: false,
                message: "Scheme not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Scheme deleted successfully."
        });

    } catch (error) {
        console.error("Delete Scheme Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete scheme."
        });
    }
};