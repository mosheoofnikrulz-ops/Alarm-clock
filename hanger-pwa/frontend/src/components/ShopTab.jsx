import { ShoppingBag, Loader2, AlertCircle, X } from "lucide-react";
import TagCard from "./TagCard";
import { CATEGORY_LABEL_HE } from "../constants";

export default function ShopTab({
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
  findItem,
}) {
  return (
    <div>
      {!shopImage && (
        <button
          onClick={() => shopFileRef.current?.click()}
          className="w-full py-10 rounded-xl flex flex-col items-center gap-2"
          style={{ border: "1.5px dashed #D9D2C4", color: "#5c564d", background: "#fff" }}
        >
          <ShoppingBag size={20} />
          <span className="text-[12.5px]">תמונה של הפריט שאתה שוקל לקנות</span>
        </button>
      )}
      <input ref={shopFileRef} type="file" accept="image/*" className="hidden" onChange={handleShopFileChosen} />

      {shopImage && (
        <div className="p-4 rounded-xl" style={{ background: "#fff", border: "1px solid #ECE7DD" }}>
          <div className="flex gap-3">
            <img src={shopImage} className="w-20 h-20 rounded-lg object-cover shrink-0" alt="פריט לבדיקה" style={{ border: "1px solid #ECE7DD" }} />
            <div className="flex-1">
              {shopAnalyzing && (
                <div className="flex items-center gap-2 text-[12.5px]" style={{ color: "#5c564d" }}>
                  <Loader2 className="animate-spin" size={14} /> מזהה את הפריט…
                </div>
              )}
              {!shopAnalyzing && shopItem && !shopResult && (
                <div className="text-[12.5px]" style={{ color: "#1C1815" }}>
                  <div className="hanger-serif text-[14px]">{CATEGORY_LABEL_HE[shopItem.category]}</div>
                  <div style={{ color: "#5c564d" }}>{shopItem.color} · {shopItem.style}</div>
                  {shopItem.brand && (
                    <div className="text-[10px] tracking-wide mt-1" style={{ color: "#B98A46" }}>{shopItem.brand}</div>
                  )}
                  {shopItem.shop_similar && (
                    <div className="text-[11px] mt-0.5" style={{ color: "#948C82" }}>{shopItem.shop_similar}</div>
                  )}
                </div>
              )}
            </div>
            <button onClick={resetShop} style={{ color: "#948C82" }}><X size={16} /></button>
          </div>

          {shopItem && !shopResult && !shopAnalyzing && (
            <div className="mt-3 flex gap-2">
              <input
                value={shopSize}
                onChange={(e) => setShopSize(e.target.value)}
                placeholder="מידה (לא חובה), למשל M או 42"
                className="flex-1 text-[12.5px] px-3 py-2 rounded-full outline-none"
                style={{ border: "1px solid #ECE7DD", color: "#1C1815" }}
              />
              <button
                onClick={checkFit}
                disabled={shopLoading}
                className="pill flex items-center gap-1 shrink-0"
                style={{ background: "#B98A46", color: "#fff", borderColor: "#B98A46" }}
              >
                {shopLoading ? <Loader2 className="animate-spin" size={12} /> : null}
                {shopLoading ? "בודק…" : "בדיקה מול הארון"}
              </button>
            </div>
          )}

          {shopError && (
            <div className="mt-3 flex items-center gap-1.5 text-[12px]" style={{ color: "#B5495B" }}>
              <AlertCircle size={13} /> {shopError}
            </div>
          )}

          {shopResult && (
            <div className="mt-4 pt-4" style={{ borderTop: "1px dashed #ECE7DD" }}>
              <div className="flex items-baseline gap-2">
                <span className="hanger-serif text-[26px]" style={{ color: "#B98A46" }}>{shopResult.score}</span>
                <span className="text-[12px]" style={{ color: "#948C82" }}>מתוך 10 · {shopResult.verdict}</span>
              </div>
              <p className="text-[12.5px] mt-2 leading-relaxed" style={{ color: "#1C1815" }}>{shopResult.reason}</p>

              {shopResult.similar_to && findItem(shopResult.similar_to) && (
                <div className="mt-4">
                  <div className="text-[11px] tracking-wide mb-1.5" style={{ color: "#948C82" }}>הכי דומה לך יש</div>
                  <div className="flex items-center gap-3">
                    <TagCard item={findItem(shopResult.similar_to)} small />
                    <p className="text-[11.5px] flex-1" style={{ color: "#5c564d" }}>{shopResult.similar_to_note}</p>
                  </div>
                </div>
              )}

              {shopResult.size_note && (
                <div className="mt-4">
                  <div className="text-[11px] tracking-wide mb-1.5" style={{ color: "#948C82" }}>לגבי המידה</div>
                  <p className="text-[11.5px] leading-relaxed" style={{ color: "#5c564d" }}>{shopResult.size_note}</p>
                </div>
              )}

              {shopResult.pairs_with?.length > 0 && (
                <div className="mt-4">
                  <div className="text-[11px] tracking-wide mb-1.5" style={{ color: "#948C82" }}>ישתלב יפה עם</div>
                  <div className="flex flex-wrap gap-2">
                    {shopResult.pairs_with.map((id) => {
                      const it = findItem(id);
                      return it ? <TagCard key={id} item={it} small /> : null;
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
