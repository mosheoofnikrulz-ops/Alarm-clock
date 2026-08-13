import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import PillGroup from "./PillGroup";
import TagCard from "./TagCard";
import { WEATHERS, OCCASIONS } from "../constants";

export default function LookTab({
  weather,
  setWeather,
  occasion,
  setOccasion,
  look,
  lookLoading,
  lookError,
  generateLook,
  findItem,
}) {
  return (
    <div>
      <div className="mb-4">
        <div className="text-[11px] tracking-wide mb-2" style={{ color: "#948C82" }}>מזג אוויר</div>
        <PillGroup options={WEATHERS} value={weather} onChange={setWeather} />
      </div>
      <div className="mb-5">
        <div className="text-[11px] tracking-wide mb-2" style={{ color: "#948C82" }}>אירוע</div>
        <PillGroup options={OCCASIONS} value={occasion} onChange={setOccasion} />
      </div>

      <button
        onClick={generateLook}
        disabled={lookLoading}
        className="w-full py-3 rounded-full flex items-center justify-center gap-2 hanger-serif text-[14px]"
        style={{ background: "#B98A46", color: "#fff" }}
      >
        {lookLoading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={15} />}
        {lookLoading ? "מסגנן…" : "תבנה לי לוק"}
      </button>

      {lookError && (
        <div className="mt-3 flex items-center gap-1.5 text-[12.5px]" style={{ color: "#B5495B" }}>
          <AlertCircle size={13} /> {lookError}
        </div>
      )}

      {look && (
        <div className="mt-6">
          <div className="flex flex-wrap gap-3 justify-center">
            {["outer", "top", "bottom", "shoes"].map((slot) => {
              const it = look[slot] ? findItem(look[slot]) : null;
              return it ? <TagCard key={slot} item={it} small /> : null;
            })}
          </div>
          {look.note && (
            <p className="hanger-serif text-[14.5px] text-center mt-5 leading-relaxed px-3" style={{ color: "#1C1815" }}>
              {look.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
