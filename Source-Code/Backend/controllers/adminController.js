
import User from "../models/User.js";
import Business from "../models/Business.js";
import Scheme from "../models/Scheme.js";

// GET ADMIN DASHBOARD STATISTICS
export const getDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalBusinesses,
            pendingBusinesses,
            totalSchemes
        ] = await Promise.all([
            User.countDocuments(),
            Business.countDocuments({ isActive: true }),
            Business.countDocuments({
                isActive: true,
                verificationStatus: "Pending"
            }),
            Scheme.countDocuments()
        ]);

        res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",
            stats: {
                totalUsers,
                totalBusinesses,
                pendingBusinesses,
                totalSchemes
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics",
            error: error.message
        });
    }
};

// GET ALL REGISTERED CUSTOMERS
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: "customer" })
            .select("name email phone role isActive createdAt")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Customers fetched successfully",
            totalCustomers: users.length,
            users
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch customers",
            error: error.message
        });
    }
};
