import fs from "node:fs";
import path from "node:path";

const API_KEY = process.env.GEMINI_API_KEY;
const PROMPT = (process.env.BOT_PROMPT || process.env.INPUT_PROMPT || "").trim();
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

if (!API_KEY) {
  console.error("Missing GEMINI_API_KEY");
  process.exit(1);
}
if (!PROMPT) {
  console.error("Missing BOT_PROMPT / INPUT_PROMPT");
  process.exit(1);
}

const CROPS_DIR = path.resolve("crops");
fs.mkdirSync(CROPS_DIR, { recursive: true });

const CROP_ALIASES = {
  rice: ["rice", "paddy", "धान"],
  wheat: ["wheat", "गेहूँ", "गेहूं"],
  chickpea: ["chickpea", "gram", "chana", "चना"],
  barley: ["barley", "जौ"],
  maize: ["maize", "corn", "मक्का"],
  mustard: ["mustard", "सरसों", "राई"],
  soybean: ["soybean", "सोयाबीन"],
  pigeonpea: ["pigeonpea", "arhar", "tur", "अरहर", "तुअर"],
  moong: ["moong", "मूँग", "मूंग"],
  urad: ["urad", "उड़द", "उद"]
};

function detectCropId(text) {
  const lower = text.toLowerCase();
  const match = lower.match(/\(([a-z0-9_-]+)\)/i);
  if (match) return match[1].toLowerCase();
  for (const [id, keys] of Object.entries(CROPS_ALIASES)) {
    if (keys.some(k => lower.includes(k.toLowerCase()))) return id;
  }
  return "chickpea";
}

function norm(v) {
  return String(v ?? "").replace(/\s+/g, " ").trim();
}

function mergeArr(existing = [], incoming = []) {
  const out = [];
  const seen = new Set();
  for (const x of [...existing, ...incoming]) {
    const val = typeof x === "string" ? norm(x) : JSON.stringify(x);
    if (!val) continue;
    const key = val.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(typeof x === "string" ? val : x);
    }
  }
  return out;
}

function mergeSections(existing = [], incoming = []) {
  const map = new Map();
  for (const s of existing) {
    if (!s || typeof s !== "object") continue;
    const title = norm(s.title || "जानकारी");
    map.set(title.toLowerCase(), { title, items: mergeArr([], s.items || []) });
  }
  for (const s of incoming) {
    if (!s || typeof s !== "object") continue;
    const title = norm(s.title || "जानकारी");
    const key = title.toLowerCase();
    const prev = map.get(key) || { title, items: [] };
    map.set(key, { title: prev.title || title, items: mergeArr(prev.items, s.items || []) });
  }
  return Array.from(map.values());
}

function extractJson(raw) {
  const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
  const m = cleaned.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("Invalid JSON from Gemini");
  return JSON.parse(m[0]);
}

async function main() {
  const cropId = detectCropId(PROMPT);
  const filePath = path.join(CROPS_DIR, `${cropId}.json`);

  let current = {
    id: cropId,
    name: cropId,
    varieties: [],
    seedTreatment: [],
    fertilizer: [],
    diseases: [],
    pests: [],
    sections: []
  };

  if (fs.existsSync(filePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      current = { ...current, ...parsed, id: parsed.id || cropId };
    } catch {}
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{
        role: "user",
        parts: [{
          text: `Return ONLY a valid JSON object for Hindi farming app Krishi-one with keys:
          "name", "varieties", "seedTreatment", "fertilizer", "diseases", "pests", "sections" (each {"title","items"}).
          Crop: ${cropId}\nRequest: ${PROMPT}`
        }]
      }],
      generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
    })
  });

  if (!res.ok) throw new Error(`Gemini API ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const incoming = extractJson(raw);

  const merged = {
    id: cropId,
    name: norm(incoming?.name || current.name || cropId),
    varieties: mergeArr(current.varieties, incoming?.varieties),
    seedTreatment: mergeArr(current.seedTreatment, incoming?.seedTreatment),
    fertilizer: mergeArr(current.fertilizer, incoming?.fertilizer),
    diseases: mergeArr(current.diseases, incoming?.diseases),
    pests: mergeArr(current.pests, incoming?.pests),
    sections: mergeSections(current.sections, incoming?.sections)
  };

  fs.writeFileSync(filePath, JSON.stringify(merged, null, 2) + "\n", "utf8");
  console.log(`Updated ${filePath} (merge-only A-Z)`);
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
