// One-time setup: creates the Pinecone index used by utils/rag.js
// Run from the server folder:  node scripts/create-pinecone-index.js
import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY.trim() });
const name = process.env.PINECONE_INDEX || "pulseworks";

try {
  await pc.indexes.create({
    name,
    schema: {
      fields: {
        // "_values" = a classic vector index: we send our own Gemini vectors (768 numbers each)
        _values: { type: "dense_vector", dimension: 768, metric: "cosine" },
      },
    },
    deployment: { deploymentType: "managed", cloud: "aws", region: "us-east-1" },
    waitUntilReady: true,
  });
  console.log(`Index "${name}" is ready`);
} catch (e) {
  console.error("Could not create the index:", e.message);
}