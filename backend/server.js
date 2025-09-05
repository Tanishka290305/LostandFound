import dotenv from "dotenv";
dotenv.config();

import express from "express";
import multer from "multer";
import cors from "cors";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import admin from "firebase-admin";
import path from "path";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ✅ Load Firebase service account safely
const serviceAccount = JSON.parse(
  fs.readFileSync("./firebase-service-account.json", "utf8")
);

// Initialize Firebase
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Cloudinary config (from .env)
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ✅ Gemini setup (from .env)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ✅ Multer setup
const upload = multer({ dest: "uploads/" });

// ------------------- ROUTES -------------------

// Upload route
app.post("/upload", upload.single("itemFile"), async (req, res) => {
  try {
    const { itemName, itemType } = req.body;
    const localPath = req.file.path;

    // 1️⃣ Upload to Cloudinary
    const cloudinaryRes = await cloudinary.uploader.upload(localPath, {
      folder: "lost-found",
    });

    // 2️⃣ Generate description using Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `This is an image of a ${itemType} item named "${itemName}". Write a short description of this item.`;
    const result = await model.generateContent([
      prompt,
      { inlineData: { mimeType: req.file.mimetype, data: fs.readFileSync(localPath).toString("base64") } },
    ]);
    const description = result.response.text();

    // 3️⃣ Save metadata to Firestore
    const docRef = await db.collection("items").add({
      itemName,
      itemType,
      imageUrl: cloudinaryRes.secure_url,
      description,
      createdAt: new Date(),
    });

    // ✅ Clean up local temp file
    fs.unlinkSync(localPath);

    res.json({
      id: docRef.id,
      itemName,
      itemType,
      imageUrl: cloudinaryRes.secure_url,
      description,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Get all items
app.get("/items", async (req, res) => {
  try {
    const snapshot = await db.collection("items").orderBy("createdAt", "desc").get();
    const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- START SERVER -------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
