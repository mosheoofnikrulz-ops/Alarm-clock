import "dotenv/config";
import express from "express";
import cors from "cors";
import analyzeRouter from "./routes/analyze.js";
import styleRouter from "./routes/style.js";

const app = express();
const PORT = process.env.PORT || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN;

app.use(cors(CORS_ORIGIN ? { origin: CORS_ORIGIN } : {}));
app.use(express.json({ limit: "10mb" })); // images travel as base64 JSON strings

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/analyze", analyzeRouter);
app.use("/api/style", styleRouter);

app.use((req, res) => {
  res.status(404).json({ error: "לא נמצא" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "שגיאת שרת" });
});

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn("⚠️  ANTHROPIC_API_KEY לא מוגדר — קריאות ל-Claude ייכשלו. ראה .env.example");
}

app.listen(PORT, () => {
  console.log(`Hanger backend מאזין על http://localhost:${PORT}`);
});
