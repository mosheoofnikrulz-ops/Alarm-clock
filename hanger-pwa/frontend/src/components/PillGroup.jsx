export default function PillGroup({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className="pill"
          style={
            value === opt
              ? { background: "#211C1A", color: "#fff", borderColor: "#211C1A" }
              : { background: "#fff", color: "#211C1A", borderColor: "#E4DFD6" }
          }
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
