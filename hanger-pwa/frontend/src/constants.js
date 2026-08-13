import { Shirt, Sparkles, ShoppingBag } from "lucide-react";

// category values returned by the vision model
export const CATEGORY_LABEL_HE = {
  outerwear: "מעיל / ז'קט",
  button_up: "חולצה מכופתרת",
  top: "חולצה / גופייה",
  bottom: "מכנס",
  shoes: "נעליים",
};

export const LAYERS = [
  { id: "outer", label: "ז'קטים, מעילים וחולצות מכופתרות", cats: ["outerwear", "button_up"] },
  { id: "top", label: "חולצות וגופיות", cats: ["top"] },
  { id: "bottom", label: "מכנסיים", cats: ["bottom"] },
  { id: "shoes", label: "נעליים", cats: ["shoes"] },
];

export const WEATHERS = ["חם", "נעים", "קר", "גשום"];
export const OCCASIONS = ["קז'ואל", "עבודה", "רשמי", "דייט", "ספורט"];

export const TABS = [
  { id: "closet", label: "הארון", icon: Shirt },
  { id: "look", label: "קבלת לוק", icon: Sparkles },
  { id: "shop", label: "בדיקת קניה", icon: ShoppingBag },
];
