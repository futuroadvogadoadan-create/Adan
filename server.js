import express from "express";
import cors from "cors";
import multer from "multer";
import JSZip from "jszip";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { z } from "zod";

const PORT = process.env.PORT || 3000;
const MAX_FILE = 25 * 1024 * 1024;
const MAX_JSON = 512 * 1024;
const MAX_ENTRIES = 2000;
const MAX_TOTAL = 60 * 1024 * 1024;

const app = express();
app.use(cors());
app.use(express.json({ limit: "40mb" }));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE } });

function safePath(p) {
  return p && !p.includes("..") && !p.startsWith("/") && !/^[A-Za-z]:/.test(p);
}

function readLimited(file, limit) {
  return new Promise((resolve) => {
    let total = 0, truncated = false, chunks = [], stream;
    try { stream = file.internalStream("uint8array"); }
    catch (e) { return resolve({ text: "", truncated: false, error: e.message }); }
    let done = false;
    function end() {
      if (done) return;
      done = true;
      let text = "";
      try {
        const buf = new Uint8Array(total);
        let off = 0;
        for (const c of chunks) { buf.set(c, off); off += c.length; }
        text = new TextDecoder("utf-8", { fatal: false }).decode(buf);
      } catch (_) {}
      resolve({ text, truncated });
    }
    stream.on("data", (d) => {
      if (truncated || !d || !d.length) return;
      if (total + d.length > limit) {
        const r = limit - total;
        if (r > 0) { chunks.push(d.slice(0, r)); total += r; }
        truncated = true;
        try { stream.pause(); } catch (_) {}
        end();
        return;
      }
      chunks.push(d);
      total += d.length;
    }).on("error", (e) => resolve({ text: "", truncated: false, error: e.message }))
      .on("end", end).resume();
  });
}

async function analisar(buffer, name, goal) {
  const errors = [], warnings = [], infos = [], ignored = [];
  if (buffer.length > MAX_FILE) throw new Error("Arquivo maior que 25 MB.");
  let zip;
  try { zip = await JSZip.loadAsync(buffer); }
  catch (e) { throw new Error("ZIP invalido ou corrompido."); }

  const entries = [];
  zip.forEach((p, e) => entries.push({ path: p, dir: e.dir, _entry: e }));
  if (entries.length > MAX_ENTRIES) ignored.push("Mais de " + MAX_ENTRIES + " entradas; extras ignoradas.");

  const safe = [];
  let sum = 0;
  for (const e of entries.slice(0, MAX_ENTRIES)) {
    if (!safePath(e.path)) { ignored.push("Caminho suspeito: " + e.path); continue; }
    if (e.dir) continue;
    let declared = 0;
    try { declared = (e._entry._data && e._entry._data.uncompressedSize) || 0; } catch (_) {}
    sum += declared;
    if (sum > MAX_TOTAL) { ignored.push("Limite descompactado excedido em " + e.path); break; }
    safe.push(e);
  }

  const manifests = safe.filter(x => x.path.toLowerCase().endsWith("manifest.json"));
  if (!manifests.length) errors.push("Nenhum manifest.json encontrado.");

  for (const me of manifests.slice(0, 50)) {
    const r = await readLimited(me._entry, MAX_JSON);
    if (r.error) { errors.push("Erro ao ler " + me.path + ": " + r.error); continue; }
    if (r.truncated) { ignored.push("Manifest >512KB: " + me.path); continue; }
    try {
      const m = JSON.parse(r.text);
      if (!m.header || !m.header.uuid) errors.push("Sem header.uuid: " + me.path);
      if (!m.header || !m.header.version) errors.push("Sem header.version: " + me.path);
      if (!Array.isArray(m.modules) || !m.modules.length) errors.push("Sem modules: " + me.path);
      infos.push("Manifesto analisado: " + me.path);
    } catch (err) { errors.push("JSON invalido em " + me.path + ": " + err.message); }
  }

  const jsons = safe.filter(x => x.path.toLowerCase().endsWith(".json") && !x.path.toLowerCase().endsWith("manifest.json"));
  for (const je of jsons.slice(0, 50)) {
    const r = await readLimited(je._entry, MAX_JSON);
    if (r.truncated) { ignored.push("JSON >512KB: " + je.path); continue; }
    try { JSON.parse(r.text); } catch (err) { errors.push("JSON invalido em " + je.path + ": " + err.message); }
  }

  const nested = [];
  zip.forEach((p, e) => { if (!e.dir && p.toLowerCase().endsWith(".mcpack") && safePath(p)) nested.push(p); });
  if (nested.length) warnings.push("Pacotes .mcpack internos NAO abertos por seguranca: " + nested.join(", "));

  let report = "ANALISE ESTATICA (NAO TESTADO NO MINECRAFT)\n";
  report += "Ficheiro: " + name + " (" + (buffer.length / 1024).toFixed(1) + " KB)\n";
  report += "Objetivo: " + (goal || "(nao informado)") + "\n\n";
  report += "ERROS (" + errors.length + "):\n" + (errors.length ? errors.map(x => "- " + x).join("\n") : "(nenhum)") + "\n\n";
  report += "AVISOS (" + warnings.length + "):\n" + (warnings.length ? warnings.map(x => "- " + x).join("\n") : "(nenhum)") + "\n\n";
  report += "IGNORADOS (" + ignored.length + "):\n" + (ignored.length ? ignored.map(x => "- " + x).join("\n") : "(nenhum)") + "\n\n";
  report += "INFO:\n" + infos.map(x => "- " + x).join("\n");

  return { status: "nao_testado_no_minecraft", reportText: report, errors, warnings, infos, ignored };
}

function makeMcp() {
  const s = new McpServer({ name: "analisador-addons", version: "1.0.0" });
  s.tool("analisar_addon_minecraft", {
    file_url: z.string().optional(),
    file_base64: z.string().optional(),
    goal: z.string().optional()
  }, async ({ file_url, file_base64, goal }) => {
    try {
      let buf, name = "addon.zip";
      if (file_url) {
        const resp = await fetch(file_url);
        buf = Buffer.from(await resp.arrayBuffer());
        name = file_url.split("/").pop().split("?")[0] || name;
      } else if (file_base64) {
        buf = Buffer.from(file_base64.replace(/^data:[^;]+;base64,/, ""), "base64");
      } else {
        return { isError: true, content: [{ type: "text", text: "Envie file_url ou file_base64." }] };
      }
      const r = await analisar(buf, name, goal || "");
      return { content: [{ type: "text", text: r.reportText }] };
    } catch (e) {
      return { isError: true, content: [{ type: "text", text: "Erro: " + e.message }] };
    }
  });
  return s;
}

const sessions = new Map();
app.get("/", (req, res) => res.json({ status: "ok", aviso: "Analise estatica; nao executa Minecraft.", sse: "/sse", upload: "POST /analisar" }));
app.post("/analisar", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Envie 'file'." });
    res.json(await analisar(req.file.buffer, req.file.originalname, req.body.goal || ""));
  } catch (e) { res.status(400).json({ error: e.message }); }
});
app.get("/sse", async (req, res) => {
  const t = new SSEServerTransport("/messages", res);
  sessions.set(t.sessionId, t);
  res.on("close", () => sessions.delete(t.sessionId));
  await makeMcp().connect(t);
});
app.post("/messages", async (req, res) => {
  const t = sessions.get(req.query.sessionId);
  if (!t) return res.status(400).send("Sessao invalida");
  await t.handlePostMessage(req, res);
});
app.listen(PORT, () => console.log("Porta " + PORT));