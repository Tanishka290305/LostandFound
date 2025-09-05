import express from "express";
import fetch from "node-fetch";

const router = express.Router();

// Generate description using Gemini
router.post("/", async (req, res) => {
  const { imageUrl } = req.body;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: "Describe this object for a lost & found notice, focus on unique features." },
                { text: `Image URL: ${imageUrl}` },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    const description =
      data.candidates?.[0]?.content?.parts?.[0]?.text || "No description generated.";
    res.json({ description });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate description" });
  }
});

export default router;
