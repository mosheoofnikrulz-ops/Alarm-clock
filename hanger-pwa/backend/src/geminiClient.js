import { GoogleGenAI } from "@google/genai";

// Constructed lazily so this module can be imported before dotenv has
// populated process.env.
let client;
function getClient() {
  if (!client) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY לא מוגדר בשרת. ראה .env.example.");
    }
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
}

const MODEL = "gemini-2.5-flash"; // multimodal, fast, on Google's free tier

// Simple text (+ optional image) request that returns the response text.
// Mirrors the original client-side askClaude() — same shape, different provider.
export async function askGemini({ text, imageBase64 }) {
  const parts = [{ text }];
  if (imageBase64) {
    const data = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
    parts.unshift({ inlineData: { mimeType: "image/jpeg", data } });
  }

  const response = await getClient().models.generateContent({
    model: MODEL,
    contents: [{ role: "user", parts }],
  });

  if (!response.text) {
    // Most likely blocked by a safety filter (promptFeedback.blockReason) or
    // an empty finishReason on the first candidate.
    const blockReason = response.promptFeedback?.blockReason;
    throw new Error(
      blockReason
        ? `הבקשה נחסמה על ידי מנגנון הבטיחות (${blockReason}). נסה שוב עם תמונה/טקסט אחרים.`
        : "הסטייליסט לא החזיר תשובה. נסה שוב.",
    );
  }

  return response.text;
}
