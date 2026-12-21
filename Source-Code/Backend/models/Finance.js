import mongoose from "mongoose";

const financeSchema = new mongoose.Schema(
    {
        business: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Business",
            required: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        entryType: {
            type: String,
            enum: ["Individual", "DailySummary"],
            default: "Individual",
            required: true
        },

        transactionType: {
            type: String,
            enum: ["Income", "Expense"],
            required: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        amount: {
            type: Number,
            required: true,
            min: [0.01, "Amount must be greater than zero"]
        },

        description: {
            type: String,
            trim: true,
            maxlength: 300
        },

        transactionDate: {
            type: Date,
            required: true,
            default: Date.now
        },

        paymentMethod: {
            type: String,
            enum: ["Cash", "UPI", "Bank Transfer", "Other"],
            default: "Cash"
        }
    },
    { timestamps: true }
);

financeSchema.index({ owner: 1, transactionDate: -1 });
financeSchema.index({ business: 1, transactionDate: -1 });

const Finance = mongoose.model("Finance", financeSchema);

export default Finance;