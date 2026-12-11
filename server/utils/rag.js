// RAG helpers: file -> text -> chunks -> Gemini embeddings -> Pinecone
import { Pinecone } from "@pinecone-database/pinecone";
import { GoogleGenAI } from "@google/genai";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import ExcelJS from "exceljs";
import logger from "./logger.js";

const PDF = "application/pdf";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export const TEXT_TYPES = [PDF, DOCX, XLSX];

const EMBED_MODEL = process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001";
const DIM = 768; // must match the Pinecone index dimension
const CHUNK = 1000; // characters per chunk
const OVERLAP = 200; // characters shared between neighbouring chunks
const MAX_CHUNKS = 500;

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() }) : null;
const pc = process.env.PINECONE_API_KEY ? new Pinecone({ apiKey: process.env.PINECONE_API_KEY.trim() }) : null;
const INDEX = process.env.PINECONE_INDEX || "pulseworks";
export const ragReady = Boolean(ai && pc);
logger.info(`Pinecone: ${ragReady ? `ready, index ${INDEX}` : "PINECONE_API_KEY or GEMINI_API_KEY missing"}`);

// one namespace per team, so a team can never search another team's files
const indexFor = (team) => pc.index({ name: INDEX, namespace: String(team) });

// ---------- 1. file -> plain text ----------
export const extractText = async (type, buffer) => {
  if (type === PDF) {
    const parser = new PDFParse({ data: buffer });
    try {
      return (await parser.getText()).text;
    } finally {
      await parser.destroy();
    }
  }
  if (type === DOCX) return (await mammoth.extractRawText({ buffer })).value;
  if (type === XLSX) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer);
    const lines = [];
    wb.eachSheet((sheet) => {
      lines.push(`Sheet: ${sheet.name}`);
      sheet.eachRow((row) => {
        const cells = [];
        row.eachCell({ includeEmpty: true }, (c) => cells.push(c.text));
        lines.push(cells.join(" | "));
      });
    });
    return lines.join("\n");
  }
  return "";
};

// ---------- 2. text -> overlapping chunks ----------
export const chunkText = (text) => {
  const clean = text.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  const chunks = [];
  let start = 0;
  while (start < clean.length && chunks.length < MAX_CHUNKS) {
    let end = Math.min(start + CHUNK, clean.length);
    // try to cut at a paragraph or sentence end instead of mid-word
    if (end < clean.length) {
      const cut = Math.max(clean.lastIndexOf("\n", end), clean.lastIndexOf(". ", end));
      if (cut > start + CHUNK / 2) end = cut + 1;
    }
    const piece = clean.slice(start, end).trim();
    if (piece) chunks.push(piece);
    if (end >= clean.length) break;
    start = end - OVERLAP;
  }
  return chunks;
};

// ---------- 3. text -> vectors (Gemini embeddings) ----------
const embed = async (texts, taskType) => {
  const vectors = [];
  for (let i = 0; i < texts.length; i += 50) {
    const res = await ai.models.embedContent({
      model: EMBED_MODEL,
      contents: texts.slice(i, i + 50),
      config: { taskType, outputDimensionality: DIM },
    });
    vectors.push(...res.embeddings.map((e) => e.values));
  }
  return vectors;
};

// ---------- 4. store a document in Pinecone ----------
// returns how many chunks were stored (saved on the Doc so we can delete them later)
export const indexDocument = async (doc, buffer) => {
  const text = (await extractText(doc.type, buffer)).trim();
  const chunks = chunkText(text);
  if (chunks.length === 0) return 0;

  const vectors = await embed(chunks, "RETRIEVAL_DOCUMENT");
  const records = chunks.map((chunk, i) => ({
    id: `${doc._id}#${i}`,
    values: vectors[i],
    metadata: { documentId: String(doc._id), project: String(doc.project), name: doc.name, chunk: i, text: chunk },
  }));

  const index = indexFor(doc.team);
  for (let i = 0; i < records.length; i += 100) await index.upsert({ records: records.slice(i, i + 100) });
  logger.info(`Indexed "${doc.name}" into Pinecone: ${records.length} chunks`);
  return records.length;
};

// ---------- 5. find the chunks that best match a question ----------
export const searchDocument = async (doc, question, topK = 5) => {
  const [vector] = await embed([question], "RETRIEVAL_QUERY");
  const result = await indexFor(doc.team).query({
    vector,
    topK,
    includeMetadata: true,
    filter: { documentId: { $eq: String(doc._id) } },
  });
  return (result.matches || []).map((m) => ({ text: m.metadata.text, chunk: m.metadata.chunk, score: m.score }));
};

// ---------- 6. remove a document's vectors ----------
export const deleteDocumentVectors = async (doc) => {
  if (!ragReady || !doc.chunks) return;
  const ids = Array.from({ length: doc.chunks }, (_, i) => `${doc._id}#${i}`);
  const index = indexFor(doc.team);
  for (let i = 0; i < ids.length; i += 1000) await index.deleteMany({ ids: ids.slice(i, i + 1000) });
};