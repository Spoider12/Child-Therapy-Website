import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import "dotenv/config";
import mongoose from "mongoose";
import { allowedOrigins, protectBrowserWrites } from "./middleware/requestSecurity.js";

import { errorHandler } from "./middleware/errorHandler.js";
import { protect, requireAdmin } from "./middleware/auth.js";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";

const app = express();
app.disable("x-powered-by");
// Render has one trusted reverse proxy; adjust for other deployment topologies.
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS || 1));
app.use(helmet());

const origins = allowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) {
        return callback(null, true);
      }
      return callback(Object.assign(new Error("Request origin not allowed."), { statusCode: 403 }));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(protectBrowserWrites(origins));
app.use("/api/admin", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
app.use("/api/auth", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
app.use("/api/settings", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); });
app.use("/api/dashboard", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); });

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
  })
);

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ ok: connected });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", authRoutes);
app.use("/api", publicRoutes);
app.use("/api/dashboard", protect, requireAdmin, dashboardRoutes);
app.use("/api/admin", protect, requireAdmin, adminRoutes);
app.use("/api/settings", protect, requireAdmin, settingsRoutes);

app.use((req, res) => res.status(404).json({ message: "Not found." }));
app.use(errorHandler);

export default app;
