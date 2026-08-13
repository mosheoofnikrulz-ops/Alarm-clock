import { TABS } from "../constants";

export default function Tabs({ active, onChange }) {
  return (
    <div className="flex justify-center gap-2 mb-6">
      {TABS.map((t) => {
        const Icon = t.icon;
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className="tab-btn"
            style={isActive ? { background: "#1C1815", color: "#fff" } : { background: "#fff", color: "#5c564d", border: "1px solid #ECE7DD" }}
          >
            <Icon size={14} />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
