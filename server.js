import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";

import connectDB from "./utils/db.js";
import chatRouter from "./routes/chat.route.js";
import authRouter from "./routes/auth.route.js";

dotenv.config();

const app = express();

// ==========================================
// CORS
// =========================================

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://chatbot-x-gamma.vercel.app"
    ],
    credentials: true,
  })
);
// ==========================================
// MIDDLEWARE
// ==========================================

app.use(express.json());
app.use(cookieParser());

// ==========================================
// ROUTES
// ==========================================

app.use("/api/auth", authRouter);
app.use("/api/", chatRouter);

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RAG backend is running",
  });
});

// ==========================================
// SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();