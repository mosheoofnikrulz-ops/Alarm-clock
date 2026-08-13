import { useState } from "react";
import { Loader2 } from "lucide-react";
import Header from "./components/Header";
import Tabs from "./components/Tabs";
import ClosetTab from "./components/ClosetTab";
import LookTab from "./components/LookTab";
import ShopTab from "./components/ShopTab";
import { useWardrobe } from "./hooks/useWardrobe";
import { useLook } from "./hooks/useLook";
import { useShopCheck } from "./hooks/useShopCheck";

export default function App() {
  const [tab, setTab] = useState("closet");
  const wardrobeState = useWardrobe();
  const lookState = useLook(wardrobeState.wardrobe);
  const shopState = useShopCheck(wardrobeState.wardrobe);

  return (
    <div dir="rtl" className="min-h-screen w-full" style={{ background: "#FBFAF8" }}>
      <div className="max-w-md mx-auto px-4 pb-10">
        <Header />
        <Tabs active={tab} onChange={setTab} />

        {!wardrobeState.ready ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" style={{ color: "#B98A46" }} size={24} />
          </div>
        ) : (
          <>
            {tab === "closet" && <ClosetTab {...wardrobeState} />}
            {tab === "look" && <LookTab {...lookState} findItem={wardrobeState.findItem} />}
            {tab === "shop" && <ShopTab {...shopState} findItem={wardrobeState.findItem} />}
          </>
        )}
      </div>
    </div>
  );
}
