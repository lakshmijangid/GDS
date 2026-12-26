import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { connectDB } from "./db.js";
import { notFound, errorHandler } from "./middleware/error.js";
import { msg, langOf } from "./utils/messages.js";

import publicRoutes from "./routes/public.js";
import orderRoutes from "./routes/orders.js";
import reviewRoutes from "./routes/reviews.js";
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";

const app = express();

app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
/* CLIENT_URL mein ek ya kai origin comma se de sakte hain, jaise:
   CLIENT_URL=https://gajjudigitalstick.com,https://www.gajjudigitalstick.com  */
const allowedOrigins = String(process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean)
  .concat(["http://localhost:5173", "http://localhost:4173"]);

if (process.env.NODE_ENV === "production" && !process.env.CLIENT_URL) {
  console.warn(
    "\u26a0  CLIENT_URL is not set — every origin is allowed. " +
      "Set it to your site's URL before going live."
  );
}

app.use(
  cors({
    origin: (origin, cb) => {
      // Server-to-server aur curl requests ka origin nahi hota
      if (!origin) return cb(null, true);
      const clean = origin.replace(/\/$/, "");
      if (allowedOrigins.includes(clean)) return cb(null, true);
      // CLIENT_URL set hi nahi hai to block mat karein (galat config se site na toote)
      if (!process.env.CLIENT_URL) return cb(null, true);
      console.warn(`[cors] blocked origin: ${origin}`);
      return cb(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,
    max: 200,
    handler: (req, res) => res.status(429).json({ message: msg("tooMany", langOf(req)) }),
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/api/health", (req, res) =>
  res.json({ ok: true, service: "gajju-digital-stick-api", time: new Date().toISOString() })
);

app.use("/api", publicRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

export { app };

export function startServer() {
  return app.listen(PORT, () => console.log(`\u2713 API ready on http://localhost:${PORT}`));
}

/* Seedha `node src/index.js` chalane par hi DB connect karke server start hota hai.
   Demo mode (dev-demo.js) khud connect karta hai, isliye wahan ye skip hota hai. */
const isEntry = process.argv[1] && process.argv[1].endsWith("index.js");
if (isEntry) {
  connectDB()
    .then(startServer)
    .catch((err) => {
      console.error("DB connection failed:", err.message);
      process.exit(1);
    });
}
