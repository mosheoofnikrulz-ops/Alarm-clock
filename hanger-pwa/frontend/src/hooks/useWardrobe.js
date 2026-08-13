import { useState, useEffect, useCallback, useRef } from "react";
import { resizeImageFile, removeBackground } from "../utils/image";
import { analyzeItem } from "../api/client";
import { loadWardrobe, saveWardrobe } from "../utils/storage";

const VALID_CATEGORIES = ["outerwear", "button_up", "top", "bottom", "shoes"];

export function useWardrobe() {
  const [wardrobe, setWardrobe] = useState([]);
  const [ready, setReady] = useState(false);

  // outfit-preview selection per layer (closet tab)
  const [selected, setSelected] = useState({ outer: null, top: null, bottom: null, shoes: null });

  // add-piece flow
  const [adding, setAdding] = useState(false);
  const [pendingImage, setPendingImage] = useState(null);
  const [pendingItem, setPendingItem] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [addError, setAddError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    setWardrobe(loadWardrobe());
    setReady(true);
  }, []);

  const persist = useCallback((items) => {
    saveWardrobe(items);
  }, []);

  async function handleFileChosen(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAddError("");
    setAdding(true);
    try {
      const resized = await resizeImageFile(file);
      const cutout = await removeBackground(resized);
      setPendingImage(cutout);
      setAnalyzing(true);
      const parsed = await analyzeItem(cutout);
      setPendingItem(parsed);
    } catch (err) {
      setAddError(err.message || "לא הצלחתי לנתח את התמונה");
    } finally {
      setAnalyzing(false);
    }
  }

  function confirmAdd() {
    if (!pendingItem || !pendingImage) return;
    const newItem = {
      id: `${Date.now()}`,
      code: wardrobe.length + 1,
      image: pendingImage,
      category: VALID_CATEGORIES.includes(pendingItem.category) ? pendingItem.category : "top",
      color: pendingItem.color || "ניטרלי",
      style: pendingItem.style || "",
      description: pendingItem.description || "",
      brand: pendingItem.brand || null,
      shopSimilar: pendingItem.shop_similar || "",
    };
    const next = [...wardrobe, newItem];
    setWardrobe(next);
    persist(next);
    cancelAdd();
  }

  function cancelAdd() {
    setAdding(false);
    setPendingImage(null);
    setPendingItem(null);
    setAddError("");
  }

  function deleteItem(id) {
    const next = wardrobe.filter((i) => i.id !== id);
    setWardrobe(next);
    persist(next);
    setSelected((s) => {
      const copy = { ...s };
      Object.keys(copy).forEach((k) => { if (copy[k] === id) copy[k] = null; });
      return copy;
    });
  }

  function toggleSelect(layerId, id) {
    setSelected((s) => ({ ...s, [layerId]: s[layerId] === id ? null : id }));
  }

  const findItem = (id) => wardrobe.find((i) => i.id === id);
  const itemsInLayer = (layer) => wardrobe.filter((i) => layer.cats.includes(i.category));

  return {
    wardrobe,
    ready,
    selected,
    toggleSelect,
    findItem,
    itemsInLayer,
    adding,
    setAdding,
    pendingImage,
    pendingItem,
    analyzing,
    addError,
    fileInputRef,
    handleFileChosen,
    confirmAdd,
    cancelAdd,
    deleteItem,
  };
}
