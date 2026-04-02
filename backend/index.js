import express from "express"
import multer from "multer"
import dotenv from "dotenv"
import fs from "fs"
import cors from "cors"
import pdfParse from "pdf-parse"
import { Document } from "@langchain/core/documents"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters"
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai"
import { Pinecone } from "@pinecone-database/pinecone"
import { PineconeStore } from "@langchain/pinecone"

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())
const upload = multer({ dest: "uploads/" })

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY
})

app.post("/upload", upload.single("pdf"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" })
  }

  const filePath = req.file.path

  try {
    // 1️⃣ Load PDF
    const fileBuffer = fs.readFileSync(filePath)
    const pdfData = await pdfParse(fileBuffer)
    const docs = [new Document({
      pageContent: pdfData.text,
      metadata: { source: req.file.originalname }
    })]
    console.log("Loaded")
    // 2️⃣ Chunk
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 100
    })
    const splitDocs = await splitter.splitDocuments(docs)
console.log("Chunked")
    // 3️⃣ Embed + Store
  const embeddings = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GOOGLE_API_KEY,
  model: "gemini-embedding-001"  // ✅ exact name from your API
})
console.log("Embedded")
console.log("Split docs count:", splitDocs.length)
console.log("First chunk length:", splitDocs[0].pageContent.length)
const testVector = await embeddings.embedQuery("hello world")
console.log("Embedding length:", testVector.length)
    const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME)
    await PineconeStore.fromDocuments(splitDocs, embeddings, {
      pineconeIndex,
      namespace: "pdf-documents"
    })
    console.log("Indexed")
    res.json({
      message: "PDF processed and stored in Pinecone",
      chunks: splitDocs.length
    })

  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Processing failed" })
  } finally {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
  }
})
app.get("/models", async (req, res) => {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GOOGLE_API_KEY}`
  )
  const data = await response.json()
  const embeddingModels = data.models.filter(m => 
    m.supportedGenerationMethods?.includes("embedContent")
  )
  console.log(embeddingModels.map(m => m.name))  // ✅ added
  res.json(embeddingModels.map(m => m.name))
})
app.listen(3000, () => {
  console.log("Server running on port 3000")
})