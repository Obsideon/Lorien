require("dotenv").config();

const express = require("express");
const path = require("path");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const AdmZip = require("adm-zip");
const { createWorker } = require("tesseract.js");

const app = express();
const port = Number(process.env.PORT) || 4173;
const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
const placeholderPattern = /^(paste_|your_|replace_|change_|example)/i;
const configured = Boolean(
  apiKey &&
  voiceId &&
  !placeholderPattern.test(apiKey) &&
  !placeholderPattern.test(voiceId)
);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024, files: 10 },
  fileFilter: (_request, file, callback) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain",
      "image/jpeg",
      "image/png",
      "image/webp"
    ];
    callback(null, allowed.includes(file.mimetype));
  }
});

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname)));

app.get("/api/voice-status", (_request, response) => {
  response.json({
    configured,
    provider: "elevenlabs"
  });
});

function cleanExtractedText(text) {
  return String(text || "")
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[^\S\r\n]+/g, " ")
    .trim();
}

async function extractPptx(buffer) {
  const zip = new AdmZip(buffer);
  const slideEntries = zip
    .getEntries()
    .filter((entry) => /^ppt\/slides\/slide\d+\.xml$/i.test(entry.entryName))
    .sort((a, b) => {
      const aNumber = Number(a.entryName.match(/slide(\d+)/)?.[1] || 0);
      const bNumber = Number(b.entryName.match(/slide(\d+)/)?.[1] || 0);
      return aNumber - bNumber;
    });

  const slides = slideEntries.map((entry, index) => {
    const xml = entry.getData().toString("utf8");
    const text = [...xml.matchAll(/<a:t>([\s\S]*?)<\/a:t>/gi)]
      .map((match) => match[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&"))
      .join(" ");
    return text ? `Slide ${index + 1}\n${text}` : "";
  });
  return slides.filter(Boolean).join("\n\n");
}

async function extractFile(file) {
  if (file.mimetype === "text/plain") {
    return cleanExtractedText(file.buffer.toString("utf8"));
  }

  if (file.mimetype === "application/pdf") {
    const result = await pdfParse(file.buffer);
    return cleanExtractedText(result.text);
  }

  if (file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return cleanExtractedText(result.value);
  }

  if (file.mimetype === "application/vnd.openxmlformats-officedocument.presentationml.presentation") {
    return cleanExtractedText(await extractPptx(file.buffer));
  }

  if (file.mimetype.startsWith("image/")) {
    const worker = await createWorker("eng");
    try {
      const result = await worker.recognize(file.buffer);
      return cleanExtractedText(result.data.text);
    } finally {
      await worker.terminate();
    }
  }

  return "";
}

app.post("/api/extract-material", upload.array("files", 10), async (request, response) => {
  if (!request.files || !request.files.length) {
    return response.status(400).json({ error: "Choose at least one file or picture." });
  }

  try {
    const extracted = [];
    for (const file of request.files) {
      const text = await extractFile(file);
      extracted.push({
        name: file.originalname,
        type: file.mimetype,
        text
      });
    }

    const combinedText = extracted
      .map((item) => item.text ? `## ${item.name}\n${item.text}` : "")
      .filter(Boolean)
      .join("\n\n");

    return response.json({
      text: cleanExtractedText(combinedText),
      files: extracted,
      count: extracted.length
    });
  } catch (error) {
    console.error("Material extraction failed:", error);
    return response.status(422).json({
      error: "We could not read every item. Try a clearer image or another file format."
    });
  }
});

app.post("/api/lecture-audio", async (request, response) => {
  const text = String(request.body.text || "").trim();

  if (!text) {
    return response.status(400).json({ error: "Lecture text is required." });
  }

  if (!configured) {
    return response.status(503).json({
      error: "ElevenLabs is not configured. Add ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID to .env."
    });
  }

  try {
    const providerResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          "Accept": "audio/mpeg"
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.65,
            similarity_boost: 0.75,
            style: 0.25,
            use_speaker_boost: true
          }
        })
      }
    );

    if (!providerResponse.ok) {
      const details = await providerResponse.text();
      return response.status(providerResponse.status).json({
        error: "ElevenLabs could not generate audio.",
        details
      });
    }

    const audio = Buffer.from(await providerResponse.arrayBuffer());
    response.setHeader("Content-Type", "audio/mpeg");
    response.setHeader("Cache-Control", "private, max-age=3600");
    return response.send(audio);
  } catch (error) {
    console.error("Lecture audio generation failed:", error);
    return response.status(502).json({ error: "The audio provider could not be reached." });
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Lorien is running at http://127.0.0.1:${port}`);
});
