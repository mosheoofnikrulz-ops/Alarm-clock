import { Plus, X, Loader2, Check, AlertCircle, Shirt } from "lucide-react";
import TagCard from "./TagCard";
import { CATEGORY_LABEL_HE, LAYERS } from "../constants";

export default function ClosetTab({
  wardrobe,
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
  deleteItem,
}) {
  return (
    <div>
      <button
        onClick={() => setAdding((a) => !a)}
        className="w-full mb-5 py-3 rounded-full flex items-center justify-center gap-2 hanger-serif text-[14px]"
        style={{ background: "#1C1815", color: "#fff" }}
      >
        {adding ? <X size={15} /> : <Plus size={15} />}
        {adding ? "סגירה" : "הוספת פריט"}
      </button>

      {adding && (
        <div className="mb-6 p-4 rounded-xl" style={{ background: "#fff", border: "1px solid #ECE7DD" }}>
          {!pendingImage && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-8 rounded-lg flex flex-col items-center gap-2"
              style={{ border: "1.5px dashed #D9D2C4", color: "#5c564d" }}
            >
              <Plus size={18} />
              <span className="text-[12.5px]">העלאת תמונה</span>
            </button>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChosen} />

          {pendingImage && (
            <div className="flex gap-3">
              <img src={pendingImage} className="w-20 h-20 rounded-lg object-cover shrink-0" alt="פריט חדש" style={{ border: "1px solid #ECE7DD" }} />
              <div className="flex-1 min-w-0">
                {analyzing && (
                  <div className="flex items-center gap-2 text-[12.5px]" style={{ color: "#5c564d" }}>
                    <Loader2 className="animate-spin" size={14} /> מזהה את הפריט…
                  </div>
                )}
                {!analyzing && pendingItem && (
                  <div className="text-[12.5px]" style={{ color: "#1C1815" }}>
                    <div className="hanger-serif text-[14px]">{CATEGORY_LABEL_HE[pendingItem.category]}</div>
                    <div style={{ color: "#5c564d" }}>{pendingItem.color} · {pendingItem.style}</div>
                    {pendingItem.brand && (
                      <div className="text-[10px] tracking-wide mt-1" style={{ color: "#B98A46" }}>{pendingItem.brand}</div>
                    )}
                    {pendingItem.shop_similar && (
                      <div className="text-[11px] mt-0.5" style={{ color: "#948C82" }}>{pendingItem.shop_similar}</div>
                    )}
                    <button
                      onClick={confirmAdd}
                      className="mt-2 pill flex items-center gap-1"
                      style={{ background: "#B98A46", color: "#fff", borderColor: "#B98A46" }}
                    >
                      <Check size={12} /> הוספה לארון
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
          {addError && (
            <div className="mt-2 flex items-center gap-1.5 text-[12px]" style={{ color: "#B5495B" }}>
              <AlertCircle size={13} /> {addError}
            </div>
          )}
        </div>
      )}

      {wardrobe.length === 0 && !adding && (
        <div className="text-center py-10 px-4">
          <Shirt className="mx-auto mb-3" size={26} style={{ color: "#D9D2C4" }} />
          <p className="hanger-serif text-[16px]" style={{ color: "#1C1815" }}>הארון שלך ריק</p>
          <p className="text-[12.5px] mt-1.5 leading-relaxed" style={{ color: "#948C82" }}>
            הוסף את הפריט הראשון - צלם או העלה תמונה והסטייליסט יתייג אותו בשבילך.
          </p>
        </div>
      )}

      {wardrobe.length > 0 && (
        <div className="space-y-6">
          {LAYERS.map((layer) => {
            const items = itemsInLayer(layer);
            return (
              <div key={layer.id}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] tracking-wide" style={{ color: "#948C82" }}>{layer.label}</span>
                  {items.length > 0 && <span className="text-[10px]" style={{ color: "#C9C2B8" }}>הזז לצדדים ←→</span>}
                </div>
                {items.length === 0 ? (
                  <div className="text-[11.5px] py-4 text-center rounded-lg" style={{ background: "#F6F3EC", color: "#B4AC9F" }}>
                    אין עדיין פריטים בשכבה הזו
                  </div>
                ) : (
                  <div className="row-scroll">
                    {items.map((item) => (
                      <TagCard
                        key={item.id}
                        item={item}
                        onDelete={deleteItem}
                        onClick={() => toggleSelect(layer.id, item.id)}
                        selected={selected[layer.id] === item.id}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {Object.values(selected).some(Boolean) && (
            <div className="pt-2">
              <div className="text-[11px] tracking-wide mb-2" style={{ color: "#948C82" }}>איך זה נראה ביחד</div>
              <div className="p-3 rounded-xl flex flex-col gap-2" style={{ background: "#fff", border: "1px solid #ECE7DD" }}>
                {LAYERS.map((layer) => {
                  const it = selected[layer.id] ? findItem(selected[layer.id]) : null;
                  return (
                    <div key={layer.id} className="flex items-center gap-3 h-14">
                      {it ? (
                        <img src={it.image} className="w-14 h-14 rounded-lg object-cover" alt={it.description} style={{ border: "1px solid #ECE7DD" }} />
                      ) : (
                        <div className="w-14 h-14 rounded-lg flex items-center justify-center" style={{ background: "#F6F3EC", color: "#D9D2C4" }}>
                          <Shirt size={16} />
                        </div>
                      )}
                      <div className="text-[12px]" style={{ color: it ? "#1C1815" : "#C9C2B8" }}>
                        {it ? `${CATEGORY_LABEL_HE[it.category]} · ${it.color}` : "לא נבחר"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
