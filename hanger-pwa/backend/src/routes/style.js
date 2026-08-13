import { Router } from "express";
import { askClaude } from "../anthropicClient.js";
import { extractJSON } from "../utils/extractJSON.js";
import { lookPrompt, fitCheckPrompt } from "../prompts.js";

const router = Router();

// POST /api/style { mode: "look", wardrobe, weather, occasion } -> { outer, top, bottom, shoes, note }
// POST /api/style { mode: "fit", shopItem, wardrobe, shopSize } -> { score, verdict, reason, ... }
router.post("/", async (req, res) => {
  const { mode } = req.body || {};

  try {
    let raw;

    if (mode === "look") {
      const { wardrobe, weather, occasion } = req.body;
      if (!Array.isArray(wardrobe) || !weather || !occasion) {
        return res.status(400).json({ error: "חסרים פרטים לבניית לוק (wardrobe, weather, occasion)" });
      }
      raw = await askClaude({ text: lookPrompt(wardrobe, weather, occasion) });
    } else if (mode === "fit") {
      const { shopItem, wardrobe, shopSize } = req.body;
      if (!shopItem || !Array.isArray(wardrobe)) {
        return res.status(400).json({ error: "חסרים פרטים לבדיקת התאמה (shopItem, wardrobe)" });
      }
      raw = await askClaude({ text: fitCheckPrompt(shopItem, wardrobe, shopSize) });
    } else {
      return res.status(400).json({ error: "mode לא תקין — נדרש 'look' או 'fit'" });
    }

    const parsed = extractJSON(raw);
    if (!parsed) {
      return res.status(502).json({ error: "הסטייליסט לא הצליח לענות" });
    }
    res.json(parsed);
  } catch (err) {
    console.error("style error:", err);
    res.status(500).json({ error: err.message || "משהו השתבש בבקשת הסטיילינג" });
  }
});

export default router;
