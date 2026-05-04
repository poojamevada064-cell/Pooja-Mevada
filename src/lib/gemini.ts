import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function solveProblem(imageData: string) {
  try {
    // Remove the data:image/jpeg;base64, prefix if present
    const base64Data = imageData.split(',')[1] || imageData;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Data,
            },
          },
          {
            text: "Analyze this image. If it's a math, science, or technical problem, solve it step-by-step for a student. Use clear headings and logical steps. If no specific problem is detected, describe what you see and mention that no problem was found.",
          },
        ],
      },
    });

    return response.text || "No explanation generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error(error instanceof Error ? error.message : "Failed to analyze image");
  }
}
