export const isPrismaErrorCode = (error, code) =>
    Boolean(error && typeof error === "object" && error.code === code);

export const isDatabaseConnectivityError = (error) => {
    const code = error?.code;
    return code === "P1001" || code === "P1002" || code === "P1008" || code === "P1017";
};

export const handlePrismaError = (
    res,
    error,
    fallbackMessage = "An unexpected database error occurred.",
    context = "Database Error"
) => {
    if (isPrismaErrorCode(error, "P2002")) {
        return res.status(409).json({
            success: false,
            message: "A record with this unique value already exists."
        });
    }

    if (isPrismaErrorCode(error, "P2025")) {
        return res.status(404).json({
            success: false,
            message: "Requested record was not found."
        });
    }

    if (isPrismaErrorCode(error, "P2003")) {
        return res.status(409).json({
            success: false,
            message: "Operation violates a related record constraint."
        });
    }

    if (isPrismaErrorCode(error, "P2023")) {
        return res.status(400).json({
            success: false,
            message: "Invalid identifier format."
        });
    }

    if (isDatabaseConnectivityError(error)) {
        console.error(`${context} (connectivity):`, error.code);
        return res.status(503).json({
            success: false,
            message: "Database service is temporarily unavailable. Please try again."
        });
    }

    console.error(`${context}:`, error?.message || error);

    return res.status(500).json({
        success: false,
        message: fallbackMessage
    });
};
