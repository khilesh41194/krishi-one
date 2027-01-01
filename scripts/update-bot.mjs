import fs from "fs";
import path from "path";

const apiKey = (process.env.GEMINI_API_KEY || "").trim();
if (!apiKey) throw new Error("GEMINI_API_KEY missing");

const instruction = process.env.INSTRUCTION || "Update crops/wheat.json";

const prompt = `
तुम Krishi-one ऐप के डेटा बॉट हो। निर्देश के अनुसार फसल का डेटा बनाओ और ONLY valid JSON दो:
{
  "crop": {
    "id": "english_slug_like_mustard",
    "name": "हिंदी नाम (English)",
    "category": "अनाज/दलहन/तिलहन",
    "season": "रबी/खरीफ़/ज़ायद",
    "file": "crops/<id>.json",
    "varieties": ["..."],
    "seedTreatment": ["..."],
    "fertilizer": ["..."],
    "diseases": ["..."],
    "pests": ["..."],
    "sections": [
      {"title": "बुवाई व बीज दर", "items": ["..."]},
      {"title": "सिंचाई", "items": ["..."]},
      {"title": "खरपतवार नियंत्रण", "items": ["..."]},
      {"title": "कटाई, उपज व भंडारण", "items": ["..."]}
    ]
  },
  "summary": "short hindi summary"
}
नियम: id छोटा अंग्रेज़ी slug हो (जैसे wheat, chickpea, mustard, soybean), सब arrays में साफ़ हिंदी strings हों, कोई markdown या extra text न हो।
निर्देश: ${instruction}
`;

const res = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      generationConfig: {
        responseMimeType: "application/json",
        maxOutputTokens: 8192,
      },
      contents: [{ parts: [{ text: prompt }] }],
    }),
  }
);

if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);

const data = await res.json();
const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
const clean = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();

let parsed;
try {
  parsed = JSON.parse(clean);
} catch (err) {
  console.error("RAW TAIL:", clean.slice(-400));
  throw err;
}

const crop = parsed.crop;
if (!crop?.id) throw new Error("Missing crop.id");

const slug = String(crop.id).toLowerCase().replace(/[^a-z0-9_-]/g, "");
const relFile = `crops/${slug}.json`;
crop.id = slug;
crop.file = relFile;

fs.mkdirSync("crops", { recursive: true });
fs.writeFileSync(relFile, JSON.stringify(crop, null, 2) + "\n");

const indexPath = "crops-index.json";
let indexList = [];
if (fs.existsSync(indexPath)) {
  const existing = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  indexList = Array.isArray(existing) ? existing : (existing.crops || []);
}

const entry = {
  id: slug,
  name: crop.name || slug,
  category: crop.category || "",
  season: crop.season || "",
  file: relFile,
};

const idx = indexList.findIndex((x) => x.id === slug);
if (idx >= 0) indexList[idx] = { ...indexList[idx], ...entry };
else indexList.push(entry);

fs.writeFileSync(indexPath, JSON.stringify(indexList, null, 2) + "\n");
console.log(parsed.summary || `Updated ${relFile} and ${indexPath}`);
