import prisma from "../config/prisma.js";
import { createNotificationSafely } from "../services/notificationService.js";
import {
    isValidUUID,
    BUSINESS_TYPES,
    VERIFICATION_STATUSES,
    validateBusinessName,
    validatePincode,
    validatePhone,
    validateRequiredText,
    validateOptionalText,
    parsePagination
} from "../utils/validators.js";
import { formatBusiness } from "../utils/mappers.js";
import { handlePrismaError, isPrismaErrorCode } from "../utils/prismaError.js";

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
        } = req.body || {};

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

        const nameCheck = validateBusinessName(businessName);
        if (nameCheck.error) {
            return res.status(400).json({ success: false, message: nameCheck.error });
        }

        const categoryCheck = validateRequiredText(category, "Business category");
        if (categoryCheck.error) {
            return res.status(400).json({ success: false, message: categoryCheck.error });
        }

        const descriptionCheck = validateOptionalText(description, "Description", 500);
        if (descriptionCheck.error) {
            return res.status(400).json({ success: false, message: descriptionCheck.error });
        }

        if (!BUSINESS_TYPES.includes(businessType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business type."
            });
        }

        const villageCheck = validateRequiredText(address.village, "Village");
        if (villageCheck.error) {
            return res.status(400).json({ success: false, message: villageCheck.error });
        }

        const talukaCheck = validateRequiredText(address.taluka, "Taluka");
        if (talukaCheck.error) {
            return res.status(400).json({ success: false, message: talukaCheck.error });
        }

        const districtCheck = validateRequiredText(address.district, "District");
        if (districtCheck.error) {
            return res.status(400).json({ success: false, message: districtCheck.error });
        }

        const stateCheck =
            address.state !== undefined
                ? validateRequiredText(address.state, "State")
                : { value: "Maharashtra" };
        if (stateCheck.error) {
            return res.status(400).json({ success: false, message: stateCheck.error });
        }

        const pincodeCheck = validatePincode(address.pincode);
        if (pincodeCheck.error) {
            return res.status(400).json({ success: false, message: pincodeCheck.error });
        }

        const contactCheck = validatePhone(contactNumber, "Contact number");
        if (contactCheck.error) {
            return res.status(400).json({ success: false, message: "Enter a valid mobile number" });
        }

        const business = await prisma.business.create({
            data: {
                ownerId: req.user.id,
                businessName: nameCheck.value,
                category: categoryCheck.value,
                description: descriptionCheck.value ?? null,
                businessType,
                village: villageCheck.value,
                taluka: talukaCheck.value,
                district: districtCheck.value,
                state: stateCheck.value,
                pincode: pincodeCheck.value,
                contactNumber: contactCheck.value
            }
        });

        return res.status(201).json({
            success: true,
            message: "Business registered successfully!",
            business: formatBusiness(business)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Something went wrong while registering your business.",
            "Business Registration Error"
        );
    }
};

// GET LOGGED-IN USER'S ACTIVE BUSINESSES
export const getMyBusiness = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({
                success: false,
                message: pagination.error
            });
        }

        const fetched = await prisma.business.findMany({
            where: {
                ownerId: req.user.id,
                isActive: true
            },
            orderBy: { createdAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const businesses = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(
            formatBusiness
        );

        const response = {
            success: true,
            count: businesses.length,
            businesses
        };

        if (pagination.enabled) {
            response.pagination = {
                page: pagination.page,
                limit: pagination.limit,
                hasMore
            };
        }

        return res.status(200).json(response);

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch business details.",
            "Get Business Error"
        );
    }
};

// GET SINGLE BUSINESS
export const getBusinessById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const business = await prisma.business.findFirst({
            where: {
                id,
                ownerId: req.user.id,
                isActive: true
            }
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found."
            });
        }

        return res.status(200).json({
            success: true,
            business: formatBusiness(business)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch business.",
            "Get Single Business Error"
        );
    }
};

// UPDATE BUSINESS
export const updateBusiness = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const body = req.body || {};
        const data = {};

        if (body.businessName !== undefined) {
            const check = validateBusinessName(body.businessName);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.businessName = check.value;
        }

        if (body.category !== undefined) {
            const check = validateRequiredText(body.category, "Business category");
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.category = check.value;
        }

        if (body.description !== undefined) {
            const check = validateOptionalText(body.description, "Description", 500);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.description = check.value;
        }

        if (body.businessType !== undefined) {
            if (!BUSINESS_TYPES.includes(body.businessType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid business type."
                });
            }
            data.businessType = body.businessType;
        }

        if (body.contactNumber !== undefined) {
            const check = validatePhone(body.contactNumber, "Contact number");
            if (check.error) {
                return res.status(400).json({ success: false, message: "Enter a valid mobile number" });
            }
            data.contactNumber = check.value;
        }

        if (body.address !== undefined) {
            if (typeof body.address !== "object" || body.address === null || Array.isArray(body.address)) {
                return res.status(400).json({
                    success: false,
                    message: "Address must be a valid object."
                });
            }

            if (body.address.village !== undefined) {
                const check = validateRequiredText(body.address.village, "Village");
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                data.village = check.value;
            }

            if (body.address.taluka !== undefined) {
                const check = validateRequiredText(body.address.taluka, "Taluka");
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                data.taluka = check.value;
            }

            if (body.address.district !== undefined) {
                const check = validateRequiredText(body.address.district, "District");
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                data.district = check.value;
            }

            if (body.address.state !== undefined) {
                const check = validateRequiredText(body.address.state, "State");
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                data.state = check.value;
            }

            if (body.address.pincode !== undefined) {
                const check = validatePincode(body.address.pincode);
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                data.pincode = check.value;
            }
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid business fields to update."
            });
        }

        // Single query enforcing ownership and active state
        const business = await prisma.business.update({
            where: {
                id,
                ownerId: req.user.id,
                isActive: true
            },
            data
        });

        return res.status(200).json({
            success: true,
            message: "Business updated successfully!",
            business: formatBusiness(business)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update business.",
            "Update Business Error"
        );
    }
};

// DEACTIVATE BUSINESS (SOFT DELETE)
export const deleteBusiness = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const result = await prisma.business.updateMany({
            where: {
                id,
                ownerId: req.user.id,
                isActive: true
            },
            data: {
                isActive: false
            }
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Business not found or already deactivated."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Business deactivated successfully."
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to deactivate business.",
            "Deactivate Business Error"
        );
    }
};

// GET PENDING BUSINESS VERIFICATIONS (ADMIN)
export const getPendingBusinesses = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({
                success: false,
                message: pagination.error
            });
        }

        const fetched = await prisma.business.findMany({
            where: {
                verificationStatus: "Pending",
                isActive: true
            },
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true
                    }
                }
            },
            orderBy: { createdAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const businesses = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(
            formatBusiness
        );

        const response = {
            success: true,
            count: businesses.length,
            businesses
        };

        if (pagination.enabled) {
            response.pagination = {
                page: pagination.page,
                limit: pagination.limit,
                hasMore
            };
        }

        return res.status(200).json(response);

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch pending businesses.",
            "Pending Businesses Error"
        );
    }
};

// VERIFY OR REJECT BUSINESS (ADMIN)
export const updateBusinessVerification = async (req, res) => {
    try {
        const { id } = req.params;
        const { verificationStatus } = req.body || {};

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        if (
            !VERIFICATION_STATUSES.includes(verificationStatus) ||
            verificationStatus === "Pending"
        ) {
            return res.status(400).json({
                success: false,
                message: "Status must be Verified or Rejected."
            });
        }

        const business = await prisma.business.update({
            where: {
                id,
                isActive: true
            },
            data: {
                verificationStatus
            }
        });

        await createNotificationSafely({
            userId: business.ownerId,
            type:
                verificationStatus === "Verified"
                    ? "BusinessVerified"
                    : "BusinessRejected",
            title:
                verificationStatus === "Verified"
                    ? "Business verified"
                    : "Business verification rejected",
            message: `Your business "${business.businessName}" has been ${verificationStatus.toLowerCase()}.`,
            relatedEntityType: "Business",
            relatedEntityId: business.id
        });

        return res.status(200).json({
            success: true,
            message: `Business ${verificationStatus.toLowerCase()} successfully.`,
            business: formatBusiness(business)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Active business not found."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update business verification.",
            "Business Verification Error"
        );
    }
};

// GET ALL BUSINESSES (ADMIN)
export const getAllBusinesses = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({
                success: false,
                message: pagination.error
            });
        }

        const fetched = await prisma.business.findMany({
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true
                    }
                }
            },
            orderBy: { createdAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const businesses = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(
            formatBusiness
        );

        const response = {
            success: true,
            count: businesses.length,
            businesses
        };

        if (pagination.enabled) {
            response.pagination = {
                page: pagination.page,
                limit: pagination.limit,
                hasMore
            };
        }

        return res.status(200).json(response);

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch all businesses.",
            "Get All Businesses Error"
        );
    }
};
