import Groq from "groq-sdk";

const generateAIResponse = async (prompt) => {
    try {
        if (!process.env.GROQ_API_KEY) {
            throw new Error("Groq API key is missing.");
        }

        const groq = new Groq({
            apiKey: process.env.GROQ_API_KEY
        });

        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "user",
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_completion_tokens: 1500
        });

        return response.choices[0]?.message?.content || "";

    } catch (error) {
        console.error("Groq AI Error:", error.message);
        throw new Error("Unable to generate AI response.");
    }
};

export default generateAIResponse;