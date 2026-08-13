import { Router } from "express";
import { askClaude } from "../anthropicClient.js";
import { extractJSON } from "../utils/extractJSON.js";
import { itemAnalysisPrompt } from "../prompts.js";

const router = Router();

// POST /api/analyze { imageBase64 } -> { category, color, style, description, brand, shop_similar }
// Used both for tagging a new closet item and for tagging a candidate purchase in the shop-check tab.
router.post("/", async (req, res) => {
  const { imageBase64 } = req.body || {};
  if (!imageBase64) {
    return res.status(400).json({ error: "חסרה תמונה (imageBase64)" });
  }

  try {
    const raw = await askClaude({ imageBase64, text: itemAnalysisPrompt() });
    const parsed = extractJSON(raw);
    if (!parsed) {
      return res.status(502).json({ error: "לא הצלחתי לזהות את הפריט" });
    }
    res.json(parsed);
  } catch (err) {
    console.error("analyze error:", err);
    res.status(500).json({ error: err.message || "לא הצלחתי לנתח את התמונה" });
  }
});

export default router;
