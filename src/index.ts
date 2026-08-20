import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import learnRoutes from "./routes/learn";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4003;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("combined"));
app.use(rateLimit({ windowMs: 60_000, max: 60 }));

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    service: "DoyinTech Learn API",
    version: "1.0.0",
    status: "healthy",
    ai: !!process.env.OPENAI_API_KEY,
  });
});

app.use("/v1/learn", learnRoutes);

app.get("/", (_req, res) => {
  res.json({
    success: true,
    name: "DoyinTech Learn – Education & Children AI",
    endpoints: [
      "GET /health",
      "POST /v1/learn/lesson",
      "POST /v1/learn/quiz",
      "POST /v1/learn/tutor",
    ],
  });
});

app.use((err: any, _req: any, res: any, _next: any) => {
  res.status(err.status || 500).json({ success: false, error: err.message || "Server error" });
});

app.listen(PORT, () => console.log(`Learn API on :${PORT}`));
