// All calls to the AI model go through our own backend (see ../../backend).
// The frontend never sees the Gemini API key.

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

async function postJSON(path, body) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("לא הצלחתי להתחבר לשרת. ודא שה-backend רץ ושכתובתו נכונה.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || "הסטייליסט לא זמין כרגע");
  }
  return data;
}

// Tag a single garment photo (used for both "add to closet" and "check before buying").
export function analyzeItem(imageBase64) {
  return postJSON("/api/analyze", { imageBase64 });
}

// Ask the stylist to assemble a full outfit from the wardrobe.
export function generateLookRequest(wardrobe, weather, occasion) {
  const usable = wardrobe.map(({ id, category, color, style, description }) => ({
    id, category, color, style, description,
  }));
  return postJSON("/api/style", { mode: "look", wardrobe: usable, weather, occasion });
}

// Ask the stylist whether a candidate purchase fits the existing wardrobe.
export function checkFitRequest(shopItem, wardrobe, shopSize) {
  const usable = wardrobe.map(({ id, category, color, style, description, brand }) => ({
    id, category, color, style, description, brand,
  }));
  return postJSON("/api/style", { mode: "fit", shopItem, wardrobe: usable, shopSize });
}
