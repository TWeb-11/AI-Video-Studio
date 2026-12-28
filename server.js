import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();
const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
const port = process.env.PORT || 3000;
const api = "https://api.dev.runwayml.com/v1";
const version = "2024-11-06";

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(root, "public")));

function headers() {
  const key = process.env.RUNWAYML_API_SECRET;
  if (!key || key === "replace_me") throw Object.assign(new Error("Runway-API-Schlüssel fehlt. Hinterlege RUNWAYML_API_SECRET als geheime Umgebungsvariable."), { status: 503 });
  return { Authorization: `Bearer ${key}`, "X-Runway-Version": version, "Content-Type": "application/json" };
}

app.get("/api/health", (_req, res) => res.json({ ok: true, providerConfigured: Boolean(process.env.RUNWAYML_API_SECRET && process.env.RUNWAYML_API_SECRET !== "replace_me") }));

app.post("/api/generate", async (req, res) => {
  try {
    const { prompt, mode = "text", imageUrl, ratio = "1280:720", duration = 5 } = req.body || {};
    if (typeof prompt !== "string" || prompt.trim().length < 8 || prompt.length > 1000) return res.status(400).json({ error: "Bitte gib eine Beschreibung mit 8 bis 1.000 Zeichen ein." });
    if (!["text", "image"].includes(mode)) return res.status(400).json({ error: "Unbekannter Modus." });
    if (!["1280:720", "720:1280", "1024:1024"].includes(ratio)) return res.status(400).json({ error: "Ungültiges Videoformat." });
    if (mode === "image" && !/^https:\/\/\S+$/i.test(imageUrl || "")) return res.status(400).json({ error: "Bild-zu-Video benötigt eine öffentlich erreichbare HTTPS-Bildadresse." });
    if (![5, 10].includes(Number(duration))) return res.status(400).json({ error: "Wähle 5 oder 10 Sekunden." });
    const body = { model: "seedance2_5", promptText: prompt.trim(), ratio, duration: Number(duration) };
    if (mode === "image") body.promptImage = imageUrl;
    const endpoint = mode === "image" ? "image_to_video" : "text_to_video";
    const upstream = await fetch(`${api}/${endpoint}`, { method: "POST", headers: headers(), body: JSON.stringify(body) });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(upstream.status).json({ error: data.message || data.error || "Der Videodienst hat die Anfrage abgelehnt." });
    res.json({ taskId: data.id || data.taskId, status: data.status || "PENDING" });
  } catch (e) { res.status(e.status || 500).json({ error: e.message || "Interner Fehler." }); }
});

app.get("/api/tasks/:id", async (req, res) => {
  try {
    if (!/^[a-zA-Z0-9-]{8,100}$/.test(req.params.id)) return res.status(400).json({ error: "Ungültige Aufgaben-ID." });
    const upstream = await fetch(`${api}/tasks/${encodeURIComponent(req.params.id)}`, { headers: headers() });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(upstream.status).json({ error: data.message || data.error || "Status konnte nicht geladen werden." });
    res.json({ id: data.id, status: data.status, output: data.output || null, failure: data.failure || data.failureCode || null });
  } catch (e) { res.status(e.status || 500).json({ error: e.message || "Interner Fehler." }); }
});

app.listen(port, () => console.log(`AI Video Studio läuft auf Port ${port}`));