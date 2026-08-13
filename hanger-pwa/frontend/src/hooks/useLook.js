import { useState } from "react";
import { generateLookRequest } from "../api/client";
import { WEATHERS, OCCASIONS } from "../constants";

export function useLook(wardrobe) {
  const [weather, setWeather] = useState(WEATHERS[1]); // "נעים"
  const [occasion, setOccasion] = useState(OCCASIONS[0]); // "קז'ואל"
  const [look, setLook] = useState(null);
  const [lookLoading, setLookLoading] = useState(false);
  const [lookError, setLookError] = useState("");

  async function generateLook() {
    setLookError("");
    setLook(null);
    const hasTop = wardrobe.some((i) => i.category === "top" || i.category === "button_up");
    const hasBottom = wardrobe.some((i) => i.category === "bottom");
    if (!hasTop || !hasBottom) {
      setLookError("צריך להוסיף לפחות חולצה ומכנס לארון קודם.");
      return;
    }
    setLookLoading(true);
    try {
      const parsed = await generateLookRequest(wardrobe, weather, occasion);
      setLook(parsed);
    } catch (err) {
      setLookError(err.message || "משהו השתבש בבניית הלוק");
    } finally {
      setLookLoading(false);
    }
  }

  return { weather, setWeather, occasion, setOccasion, look, lookLoading, lookError, generateLook };
}
