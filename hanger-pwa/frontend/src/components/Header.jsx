export default function Header() {
  return (
    <div className="pt-8 pb-5 text-center">
      <div className="flex items-center justify-center gap-2 mb-1">
        <div style={{ width: 22, height: 2, background: "#B98A46" }} />
        <h1 className="hanger-serif text-[28px] tracking-tight" style={{ color: "#1C1815", fontWeight: 600 }}>
          HANGER
        </h1>
        <div style={{ width: 22, height: 2, background: "#B98A46" }} />
      </div>
      <p className="text-[12px] tracking-wide" style={{ color: "#948C82" }}>
        הסטייליסט האישי שלך, מבוסס על מה שכבר יש לך
      </p>
    </div>
  );
}
