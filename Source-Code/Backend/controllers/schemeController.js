
import Scheme from "../models/Scheme.js";
import Business from "../models/Business.js";
import User from "../models/User.js";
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
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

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
        console.error("Get Scheme Error:", error.message);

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

// SEARCH AND FILTER GOVERNMENT SCHEMES
export const searchSchemes = async (req, res) => {
    try {
        const {
            keyword,
            state,
            businessType,
            category
        } = req.query;

        const filter = {
            isActive: true
        };

        if (keyword && keyword.trim()) {
            const safeKeyword = keyword.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                {
                    schemeName: {
                        $regex: safeKeyword,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: safeKeyword,
                        $options: "i"
                    }
                },
                {
                    benefits: {
                        $regex: safeKeyword,
                        $options: "i"
                    }
                }
            ];
        }

        if (state && state.trim()) {
            filter.applicableStates = {
                $in: ["All", state.trim()]
            };
        }

        if (businessType && businessType.trim()) {
            filter.applicableBusinessTypes = {
                $in: [businessType.trim()]
            };
        }

        if (category && category.trim()) {
            filter.applicableCategories = {
                $in: [category.trim()]
            };
        }

        const schemes = await Scheme.find(filter).sort({
            schemeName: 1
        });

        return res.status(200).json({
            success: true,
            count: schemes.length,
            schemes
        });

    } catch (error) {
        console.error("Search Schemes Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to search government schemes."
        });
    }
};

// SAVE GOVERNMENT SCHEME
export const saveScheme = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

        const scheme = await Scheme.findOne({
            _id: id,
            isActive: true
        });

        if (!scheme) {
            return res.status(404).json({
                success: false,
                message: "Scheme not found or inactive."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                $addToSet: {
                    savedSchemes: scheme._id
                }
            },
            {
                new: true
            }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Scheme saved successfully.",
            savedSchemes: user.savedSchemes
        });

    } catch (error) {
        console.error("Save Scheme Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to save scheme."
        });
    }
};

// GET SAVED GOVERNMENT SCHEMES
export const getSavedSchemes = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate({
                path: "savedSchemes",
                match: { isActive: true }
            });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const schemes = user.savedSchemes.filter(Boolean);

        return res.status(200).json({
            success: true,
            count: schemes.length,
            schemes
        });

    } catch (error) {
        console.error("Get Saved Schemes Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch saved schemes."
        });
    }
};

// REMOVE SAVED GOVERNMENT SCHEME
export const removeSavedScheme = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            {
                $pull: {
                    savedSchemes: id
                }
            },
            {
                new: true
            }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Saved scheme removed successfully.",
            savedSchemes: user.savedSchemes
        });

    } catch (error) {
        console.error("Remove Saved Scheme Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to remove saved scheme."
        });
    }
};
