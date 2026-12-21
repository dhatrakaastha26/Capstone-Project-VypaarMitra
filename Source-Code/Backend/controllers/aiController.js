
import Business from "../models/Business.js";
import Finance from "../models/Finance.js";
import generateAIResponse from "../services/geminiService.js";

// ASK AI BUSINESS ADVISOR
export const askBusinessAdvisor = async (req, res) => {
    try {
        console.log("AI REQUEST BODY:", req.body);
        const { businessId, question, language = "English" } = req.body;

        // 1. Validate input
        if (!businessId || !question || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Business ID and question are required."
            });
        }

        if (question.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Question must not exceed 1000 characters."
            });
        }

        // 2. Find business belonging to logged-in user
        const business = await Business.findOne({
            _id: businessId,
            owner: req.user._id,
            isActive: true
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found."
            });
        }

        // 3. Fetch business financial records
        const records = await Finance.find({
            business: businessId,
            owner: req.user._id
        });

        // 4. Calculate financial summary
       let totalIncome = 0;
let totalExpenses = 0;
const expenseByCategory = {};

records.forEach((record) => {
    if (record.transactionType === "Income") {
        totalIncome += record.amount;
    } else if (record.transactionType === "Expense") {
        totalExpenses += record.amount;

        const category = record.category || "Other";

        expenseByCategory[category] =
            (expenseByCategory[category] || 0) + record.amount;
    }
});

        const netProfit = totalIncome - totalExpenses;
        const expenseRatio = totalIncome > 0
    ? ((totalExpenses / totalIncome) * 100).toFixed(2)
    : 0;

        // 5. Prepare business context for Gemini
        const prompt = `
You are Vyapaar Mitra, an AI business advisor
for rural and small business owners in India.

BUSINESS INFORMATION:
Business Name: ${business.businessName}
Category: ${business.category}
Business Type: ${business.businessType}
Village: ${business.address?.village || "Not provided"}
Taluka: ${business.address?.taluka || "Not provided"}
District: ${business.address?.district || "Not provided"}
State: ${business.address?.state || "Not provided"}

REPORTING PERIOD:
The financial figures below represent all financial records currently stored for this business.
They are not necessarily monthly figures.
Do not describe them as monthly income, monthly expenses, or monthly profit.
FINANCIAL SUMMARY:
Total Income: Rs. ${totalIncome}
Total Expenses: Rs. ${totalExpenses}
Net Profit: Rs. ${netProfit}
Expense Ratio: ${expenseRatio}%

EXPENSE BREAKDOWN:
${JSON.stringify(expenseByCategory, null, 2)}

USER QUESTION:
${question}

RESPONSE LANGUAGE:
${language}

INSTRUCTIONS:
1. Respond entirely in ${language}. Use simple, natural language that rural business owners can understand.
2. Give practical, affordable suggestions relevant to the business category.
3. Explain actionable steps the business owner can take.
4. Analyze available financial data, including income, expenses, expense categories, net profit and expense ratio.
5. Identify high-spending categories only when the expense breakdown supports it.
6. Suggest realistic cost-saving methods without assuming that high expenses are unnecessary.
7. Give exactly 3 practical recommendations based on the available information.
8. Clearly mention the reporting period. If it is unknown, refer to the figures as available recorded data.
9. Never invent missing information, local market prices, government schemes or business conditions. Clearly acknowledge insufficient data.
10. Never guarantee profits or business success. Do not judge financial ratios without reliable industry benchmarks.
11. Keep responses concise (250–350 words), avoid repetition and unnecessary introductions or conclusions.
12. Use plain text with simple numbered headings and lists. Do not use Markdown bold, heading markers, tables or asterisk bullets.
`;

        // 6. Generate AI advice
        const answer = await generateAIResponse(prompt);

        return res.status(200).json({
            success: true,
            message: "AI advice generated successfully.",
            business: business.businessName,
            financialSummary: {
                totalIncome,
                totalExpenses,
                netProfit
            },
            answer
        });

    } catch (error) {
        console.error("AI Advisor Controller Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to generate business advice. Please try again."
        });
    }
};
