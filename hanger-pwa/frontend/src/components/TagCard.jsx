import { Check, Shirt, Trash2 } from "lucide-react";
import { CATEGORY_LABEL_HE } from "../constants";

export default function TagCard({ item, onDelete, onClick, selected, small }) {
  return (
    <div className="relative shrink-0" style={{ width: small ? 116 : 138 }}>
      <button
        onClick={onClick}
        className="w-full text-right"
        style={{ cursor: onClick ? "pointer" : "default" }}
      >
        <div
          className="hanger-card"
          style={selected ? { borderColor: "#B5495B", boxShadow: "0 0 0 1.5px #B5495B" } : {}}
        >
          <div className="hanger-img">
            {item.image ? (
              <img src={item.image} alt={item.description || item.category} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#c9c2b8]">
                <Shirt size={26} strokeWidth={1.4} />
              </div>
            )}
            {selected && (
              <div
                className="absolute top-1.5 left-1.5 rounded-full flex items-center justify-center"
                style={{ width: 18, height: 18, background: "#B5495B" }}
              >
                <Check size={11} color="#fff" strokeWidth={3} />
              </div>
            )}
          </div>
          <div className="px-2.5 pt-2 pb-2.5">
            <div className="hanger-serif text-[12.5px] leading-tight text-[#211C1A]">
              {CATEGORY_LABEL_HE[item.category] || item.category}
            </div>
            <div className="text-[10px] text-[#948C82] mt-0.5">
              {item.color}{item.style ? ` · ${item.style}` : ""}
            </div>
            {item.brand && (
              <div className="text-[9px] tracking-wide mt-1" style={{ color: "#B98A46" }}>{item.brand}</div>
            )}
          </div>
        </div>
      </button>
      {onDelete && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
          className="absolute top-1.5 right-1.5 rounded-full flex items-center justify-center"
          style={{ width: 20, height: 20, background: "rgba(255,255,255,.9)", color: "#B5495B" }}
          aria-label="הסרת פריט"
        >
          <Trash2 size={11} />
        </button>
      )}
    </div>
  );
}
