import dotenv from "dotenv";
import mongoose from "mongoose";
import app from "./app.js";
import { connectDB } from "./config/db.js";

dotenv.config();

if (process.env.NODE_ENV === "production") {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("Set a strong JWT_SECRET (at least 32 characters).");
  if (!process.env.CLIENT_URL || !process.env.CLIENT_URL.split(",").every(value => /^https:\/\/[^/]+$/.test(value.trim()))) throw new Error("Set CLIENT_URL to the HTTPS frontend origins.");
}

await connectDB();

const port = process.env.PORT || 5000;

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`Server running on port ${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    server.close(async () => { await mongoose.disconnect(); process.exit(0); });
    setTimeout(() => process.exit(1), 10000).unref();
  });
}
