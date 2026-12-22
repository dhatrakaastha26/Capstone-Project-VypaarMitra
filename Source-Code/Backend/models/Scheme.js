import mongoose from "mongoose";

const schemeSchema = new mongoose.Schema(
    {
        schemeName: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        benefits: {
            type: String,
            required: true
        },

        eligibility: {
            type: [String],
            default: []
        },

        applicableBusinessTypes: {
            type: [String],
            default: []
        },

        applicableCategories: {
            type: [String],
            default: []
        },

        applicableStates: {
            type: [String],
            default: ["All"]
        },

        officialWebsite: {
            type: String,
            required: true
        },

        applicationUrl: {
            type: String,
            default: ""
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

const Scheme = mongoose.model("Scheme", schemeSchema);

export default Scheme;