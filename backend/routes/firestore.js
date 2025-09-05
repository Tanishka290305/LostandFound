import express from "express";
import admin from "firebase-admin";

const router = express.Router();

// Firestore reference
const db = admin.firestore();

// Save item to Firestore
router.post("/", async (req, res) => {
  const { itemName, itemType, description, imageUrl } = req.body;

  try {
    await db.collection("items").add({
      itemName,
      itemType,
      description,
      imageUrl,
      createdAt: Date.now(),
    });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save item" });
  }
});

// Fetch all items
router.get("/", async (req, res) => {
  try {
    const snapshot = await db.collection("items").orderBy("createdAt", "desc").get();
    const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch items" });
  }
});

export default router;
