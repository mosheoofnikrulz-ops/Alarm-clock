import { useState, useRef } from "react";
import { resizeImageFile, removeBackground } from "../utils/image";
import { analyzeItem, checkFitRequest } from "../api/client";

export function useShopCheck(wardrobe) {
  const [shopImage, setShopImage] = useState(null);
  const [shopItem, setShopItem] = useState(null);
  const [shopSize, setShopSize] = useState("");
  const [shopAnalyzing, setShopAnalyzing] = useState(false);
  const [shopResult, setShopResult] = useState(null);
  const [shopLoading, setShopLoading] = useState(false);
  const [shopError, setShopError] = useState("");
  const shopFileRef = useRef(null);

  async function handleShopFileChosen(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setShopError("");
    setShopResult(null);
    try {
      const resized = await resizeImageFile(file);
      const cutout = await removeBackground(resized);
      setShopImage(cutout);
      setShopAnalyzing(true);
      const parsed = await analyzeItem(cutout);
      setShopItem(parsed);
    } catch (err) {
      setShopError(err.message || "לא הצלחתי לנתח את התמונה");
    } finally {
      setShopAnalyzing(false);
    }
  }

  async function checkFit() {
    if (!shopItem) return;
    setShopError("");
    setShopLoading(true);
    setShopResult(null);
    try {
      const parsed = await checkFitRequest(shopItem, wardrobe, shopSize);
      setShopResult(parsed);
    } catch (err) {
      setShopError(err.message || "משהו השתבש בבדיקת הפריט");
    } finally {
      setShopLoading(false);
    }
  }

  function resetShop() {
    setShopImage(null);
    setShopItem(null);
    setShopResult(null);
    setShopError("");
    setShopSize("");
  }

  return {
    shopImage,
    shopItem,
    shopSize,
    setShopSize,
    shopAnalyzing,
    shopResult,
    shopLoading,
    shopError,
    shopFileRef,
    handleShopFileChosen,
    checkFit,
    resetShop,
  };
}
