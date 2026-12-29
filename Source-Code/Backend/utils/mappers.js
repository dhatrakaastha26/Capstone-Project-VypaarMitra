const PAYMENT_TO_PRISMA = {
    Cash: "Cash",
    UPI: "UPI",
    "Bank Transfer": "BankTransfer",
    BankTransfer: "BankTransfer",
    Other: "Other"
};

const PAYMENT_FROM_PRISMA = {
    Cash: "Cash",
    UPI: "UPI",
    BankTransfer: "Bank Transfer",
    Other: "Other"
};

export const decimalToNumber = (value) => {
    if (value === null || value === undefined) {
        return 0;
    }
    const num = Number(value);
    return Number.isFinite(num) ? Math.round(num * 100) / 100 : 0;
};

export const toPrismaPaymentMethod = (value) => {
    if (value === undefined) {
        return { value: undefined };
    }
    if (typeof value !== "string" || !PAYMENT_TO_PRISMA[value]) {
        return {
            error: "Invalid payment method. Allowed values: Cash, UPI, Bank Transfer, Other."
        };
    }
    return { value: PAYMENT_TO_PRISMA[value] };
};

export const fromPrismaPaymentMethod = (value) =>
    PAYMENT_FROM_PRISMA[value] || value;

export const formatUser = (user) => {
    if (!user) return null;
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
    };
};

export const formatBusiness = (business) => {
    if (!business) return null;

    const {
        village,
        taluka,
        district,
        state,
        pincode,
        ...rest
    } = business;

    return {
        ...rest,
        address: {
            village,
            taluka,
            district,
            state,
            pincode
        }
    };
};

export const formatFinance = (record) => {
    if (!record) return null;

    return {
        ...record,
        amount: decimalToNumber(record.amount),
        paymentMethod: fromPrismaPaymentMethod(record.paymentMethod)
    };
};

export const formatIdea = (idea) => {
    if (!idea) return null;

    return {
        ...idea,
        estimatedBudget:
            idea.estimatedBudget === null || idea.estimatedBudget === undefined
                ? null
                : decimalToNumber(idea.estimatedBudget)
    };
};

export const formatEvaluation = (evaluation) => {
    if (!evaluation) return null;
    return { ...evaluation };
};

export const formatConversation = (conversation) => {
    if (!conversation) return null;
    return { ...conversation };
};

export const formatMemory = (memory) => {
    if (!memory) return null;
    return {
        ...memory,
        isConfirmed:
            memory.source === "UserConfirmed" || memory.source === "UserEdited"
    };
};

export const formatMarketAnalysis = (analysis) => {
    if (!analysis) return null;
    return { ...analysis };
};

export const formatNotification = (notification) => {
    if (!notification) return null;
    return { ...notification };
};
