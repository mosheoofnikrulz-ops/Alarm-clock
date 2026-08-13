import Anthropic from "@anthropic-ai/sdk";

// Constructed lazily so this module can be imported before dotenv has
// populated process.env (import order shouldn't matter here).
let client;
function getClient() {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY לא מוגדר בשרת. ראה .env.example.");
    }
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

// Simple text (+ optional image) request that returns the concatenated
// visible text blocks. This mirrors the original client-side askClaude(),
// just running server-side with the real API key.
export async function askClaude({ text, imageBase64 }) {
  const content = [];
  if (imageBase64) {
    const data = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
    content.push({
      type: "image",
      source: { type: "base64", media_type: "image/jpeg", data },
    });
  }
  content.push({ type: "text", text });

  const response = await getClient().messages.create({
    model: "claude-opus-5",
    max_tokens: 2048,
    // This is a quick classification/extraction task, not deep reasoning —
    // keep thinking on (Opus 5's default) but at low effort for speed/cost,
    // rather than disabling it (disabled thinking can occasionally leak a
    // tool-style response or stray tags into the visible text).
    thinking: { type: "adaptive" },
    output_config: { effort: "low" },
    messages: [{ role: "user", content }],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("הבקשה נחסמה על ידי מנגנון הבטיחות של המודל. נסה שוב עם תמונה/טקסט אחרים.");
  }

  return response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");
}
