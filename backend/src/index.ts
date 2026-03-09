import express from "express";
import cors from "cors";
import "dotenv/config";

import peopleRouter from "./routes/people.js";
import eprRouter from "./routes/epr.js";

const app = express();
const PORT = process.env.PORT || 3000;

// CORS – whitelist the frontend origin
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((o) => o.trim())
  : ["http://localhost:5173"];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (server-to-server, curl, etc.)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("/api/people", peopleRouter);
app.use("/api/epr", eprRouter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Skynet EPR backend running on http://localhost:${PORT}`);
});

export default app;
