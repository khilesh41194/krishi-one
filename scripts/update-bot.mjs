import fs from "fs";
import path from "path";

const apiKey = (process.env.GEMINI_API_KEY || "").trim();
if (!apiKey) throw new Error("GEMINI_API_KEY missing");

const instruction = process.env.INSTRUCTION || "Update news.json";
const res = await fetch(
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text:
                'Return ONLY valid JSON without markdown: {"files":[{"path":"news.json","content":{}}],"summary":""}. Task: ' +
                instruction,
            },
          ],
        },
      ],
    }),
  }
);

if (!res.ok) {
  throw new Error(`Gemini ${res.status}: ${await res.text()}`);
}

const data = await res.json();
const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
const clean = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
const parsed = JSON.parse(clean);

for (const f of parsed.files || []) {
  const safePath = path.normalize(f.path).replace(/^(\.\.(\/|\\|$))+/, "");
  if (
    !safePath.startsWith("crops/") &&
    safePath !== "crops-index.json" &&
    safePath !== "news.json"
  ) {
    continue;
  }
  fs.mkdirSync(path.dirname(safePath), { recursive: true });
  fs.writeFileSync(safePath, JSON.stringify(f.content, null, 2) + "\n");
}
console.log(parsed.summary || "Done");
