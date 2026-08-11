import express from "express";

import Chat from "../models/chat.model.js";
import { protect } from "../middleware/auth.middleware.js";
import { askQuestion } from "../services/rag.service.js";

const router = express.Router();

// ==========================================
// GET USER CHATS
// ==========================================

router.get("/chats", protect, async (req, res) => {
  try {
    const chats = await Chat.find({
      user: req.userId,
    }).sort({
      updatedAt: -1,
    });

    res.status(200).json({
      success: true,
      chats,
    });
  } catch (error) {
    console.error("Get chats error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// GET SINGLE CHAT
// ==========================================

router.get(
  "/chats/:id",
  protect,
  async (req, res) => {
    try {
      const chat = await Chat.findOne({
        _id: req.params.id,
        user: req.userId,
      });

      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Chat not found",
        });
      }

      res.status(200).json({
        success: true,
        chat,
      });
    } catch (error) {
      console.error(
        "Get single chat error:",
        error
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// ==========================================
// SEND MESSAGE
// ==========================================

router.post("/chat", protect, async (req, res) => {
  try {
    const {
      question,
      chatId,
    } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    // --------------------------------------
    // Ask RAG / Mistral
    // --------------------------------------

    const answer = await askQuestion(
      question
    );

    let chat;

    // --------------------------------------
    // Existing chat
    // --------------------------------------

    if (chatId) {
      chat = await Chat.findOne({
        _id: chatId,
        user: req.userId,
      });

      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Chat not found",
        });
      }
    }

    // --------------------------------------
    // Create new chat
    // --------------------------------------

    else {
      chat = await Chat.create({
        user: req.userId,
        title: question.slice(0, 40),
        messages: [],
      });
    }

    // --------------------------------------
    // Add user message
    // --------------------------------------

    chat.messages.push({
      role: "user",
      text: question,
    });

    // --------------------------------------
    // Add AI response
    // --------------------------------------

    chat.messages.push({
      role: "assistant",
      text: answer,
    });

    await chat.save();

    res.status(200).json({
      success: true,
      answer,
      chat,
    });
  } catch (error) {
    console.error("Chat error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ==========================================
// RENAME CHAT
// ==========================================

router.patch(
  "/chats/:id",
  protect,
  async (req, res) => {
    try {
      const { title } = req.body;

      if (!title?.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title is required",
        });
      }

      const chat = await Chat.findOneAndUpdate(
        {
          _id: req.params.id,
          user: req.userId,
        },
        {
          title: title.trim(),
        },
        {
          new: true,
        }
      );

      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Chat not found",
        });
      }

      res.status(200).json({
        success: true,
        chat,
      });
    } catch (error) {
      console.error(
        "Rename chat error:",
        error
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// ==========================================
// DELETE CHAT
// ==========================================

router.delete(
  "/chats/:id",
  protect,
  async (req, res) => {
    try {
      const chat =
        await Chat.findOneAndDelete({
          _id: req.params.id,
          user: req.userId,
        });

      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Chat not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Chat deleted successfully",
      });
    } catch (error) {
      console.error(
        "Delete chat error:",
        error
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

export default router;