import { GoogleGenerativeAI } from "@google/generative-ai";

// Ensure you have GEMINI_API_KEY in your .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function askGemini(
  query: string,
  context: string
): Promise<string> {
  // Using gemini-1.5-flash as it's faster and more cost-effective
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const systemPrompt = `
You are the Unity Systems internal assistant. 
Answer ONLY based on the context provided below.
If the answer is not in the context, say: "I don't have that information. Please contact HR directly."
Do NOT make up any information.

--- KNOWLEDGE BASE CONTEXT ---
${context}
--- END CONTEXT ---
`;

  const result = await model.generateContent({
    contents: [
      { role: "user", parts: [{ text: systemPrompt + "\n\nEmployee Question: " + query }] }
    ],
    generationConfig: {
      maxOutputTokens: 500,
      temperature: 0.2,
    }
  });

  return result.response.text();
}
