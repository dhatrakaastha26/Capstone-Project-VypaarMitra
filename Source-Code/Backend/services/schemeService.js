import Scheme from "../models/Scheme.js";

// MATCH GOVERNMENT SCHEMES WITH BUSINESS DETAILS
const getRecommendedSchemes = async (business) => {
    const schemes = await Scheme.find({
        isActive: true
    });

    const recommendedSchemes = schemes.filter((scheme) => {

        const stateMatch =
            scheme.applicableStates.includes("All") ||
            scheme.applicableStates.includes(business.address?.state);

        const businessTypeMatch =
            scheme.applicableBusinessTypes.length === 0 ||
            scheme.applicableBusinessTypes.includes(business.businessType);

        const categoryMatch =
            scheme.applicableCategories.length === 0 ||
            scheme.applicableCategories.includes(business.category);

        return stateMatch && businessTypeMatch && categoryMatch;
    });

    return recommendedSchemes;
};

export default getRecommendedSchemes;