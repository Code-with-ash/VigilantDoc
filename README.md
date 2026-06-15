<div align="center">

# ◈ VigilantDoc

**AI-powered document intelligence — upload a PDF, ask questions, get precise answers.**

Built with React · Express · LangChain · Pinecone · Google Gemini · MongoDB

---

</div>

## Overview

VigilantDoc is a full-stack **Retrieval-Augmented Generation (RAG)** application. Users sign up, upload a PDF, and interact with it through a conversational chat interface. The system chunks the document, embeds it into a vector database, and retrieves relevant context to answer questions accurately — grounded entirely in the uploaded document.

### Key Features

- **User Authentication** — Signup/login with JWT, per-user document isolation
- **PDF Ingestion** — Upload → parse → chunk → embed → store (fully automated)
- **RAG Chat** — Ask any question, get answers grounded in your document
- **Multi-Tenant** — Each user's documents are stored in a separate Pinecone namespace (zero data leakage)
- **Auto-Cleanup** — Previous uploads are cleared before new ones, preventing stale results

---

## Architecture

```
                        ┌────────────────────────────┐
                        │     React Frontend (Vite)  │
                        │  Auth → Upload → Chat UI   │
                        └──────────┬─────────────────┘
                                   │ HTTP + JWT
                                   ▼
                        ┌────────────────────────────┐
                        │   Express Backend (Node)   │
                        │                            │
                        │  POST /signup, /login      │
                        │  POST /upload  (protected) │
                        │  GET  /query   (protected) │
                        │  DELETE /documents         │
                        └──┬──────────┬──────────┬───┘
                           │          │          │
                           ▼          ▼          ▼
                      ┌────────┐ ┌────────┐ ┌──────────┐
                      │MongoDB │ │Pinecone│ │ Google   │
                      │ Users  │ │Vectors │ │ Gemini   │
                      └────────┘ └────────┘ └──────────┘
```

---

## RAG Pipeline

### Ingestion (`POST /upload`)

```
PDF → pdf-parse → Document → RecursiveCharacterTextSplitter → GoogleGenerativeAIEmbeddings → Pinecone
```

| Step | Tool | Details |
|------|------|---------|
| Parse | `pdf-parse` | Extracts raw text from PDF |
| Chunk | `RecursiveCharacterTextSplitter` | 500 chars, 100 overlap |
| Embed | `GoogleGenerativeAIEmbeddings` | Model: `gemini-embedding-001` |
| Store | `PineconeStore.fromDocuments()` | Namespace: `user-<mongoId>` |

### Retrieval (`GET /query?q=`)

```
Question → Embed → Pinecone similarity search (top 3) → Context → Gemini LLM → Answer
```

| Step | Tool | Details |
|------|------|---------|
| Embed query | `GoogleGenerativeAIEmbeddings` | Same model as ingestion |
| Retrieve | `PineconeStore.similaritySearch()` | Top 3 chunks, user's namespace only |
| Generate | `ChatGoogleGenerativeAI` | Model: `gemini-2.0-flash` |

The LLM receives a strict system prompt that constrains it to answer **only** from the provided context. If the answer isn't in the document, it says so.

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 19 + Vite 7 + Tailwind CSS 3 | SPA with Auth/Upload/Chat screens |
| Backend | Express 4 + Node.js (ESM) | REST API server |
| Auth | JWT + bcryptjs + MongoDB | Stateless authentication |
| Database | MongoDB (Mongoose) | User accounts |
| Vector DB | Pinecone | Document embeddings storage & similarity search |
| Embeddings | Google `gemini-embedding-001` | Text → vector conversion |
| LLM | Google `gemini-2.0-flash` | Answer generation |
| Orchestration | LangChain.js | Document loading, splitting, embedding, retrieval |

---

## Project Structure

```
vigilantdoc/
├── backend/
│   ├── index.js              # Express server, routes, RAG pipeline
│   ├── db.js                 # MongoDB connection
│   ├── models/
│   │   └── User.js           # Mongoose user schema (bcrypt hashing)
│   ├── middleware/
│   │   └── auth.js           # JWT sign/verify + requireAuth middleware
│   ├── uploads/              # Temp PDF storage (auto-cleaned)
│   ├── .env                  # Secrets (never committed)
│   ├── .env.example          # Template for required env vars
│   └── package.json
│
├── frontend/
│   ├── index.html            # Entry HTML (Inter font, meta tags)
│   ├── tailwind.config.js    # Custom dark theme + animations
│   ├── src/
│   │   ├── main.jsx          # React entry point
│   │   ├── App.jsx           # Main app: Auth → Upload → Chat
│   │   └── index.css         # Design system (glass cards, glows, scrollbar)
│   └── package.json
│
├── .gitignore                # Ignores .env, node_modules, uploads, dist
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** — local install or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier)
- **Pinecone** account — [pinecone.io](https://www.pinecone.io) (free tier available)
- **Google AI** API key — [aistudio.google.com](https://aistudio.google.com/apikey)

### 1. Clone the repo

```bash
git clone https://github.com/your-username/vigilantdoc.git
cd vigilantdoc
```

### 2. Set up the backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your actual credentials:

```env
GOOGLE_API_KEY=AIzaSy...          # Google AI Studio API key
PINECONE_API_KEY=pcsk_...         # Pinecone console → API Keys
PINECONE_INDEX_NAME=vigilantdoc   # Must match your Pinecone index name
MONGO_URI=mongodb+srv://...      # MongoDB connection string
JWT_SECRET=any-long-random-string # Used to sign JWTs
```

Install dependencies and start:

```bash
npm install --legacy-peer-deps
node index.js
```

> The `--legacy-peer-deps` flag is needed due to a peer dependency mismatch between `@langchain/pinecone` and `@langchain/core`.

### 3. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Open the app

Navigate to `http://localhost:5173` (Vite dev server).

---

## API Reference

All protected routes require the header: `Authorization: Bearer <token>`

### Authentication

| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| `POST` | `/signup` | `{ username, password }` | `{ token, username }` |
| `POST` | `/login` | `{ username, password }` | `{ token, username }` |
| `GET` | `/me` | — | `{ userId, username }` |

### Documents

| Method | Endpoint | Body / Params | Response |
|--------|----------|---------------|----------|
| `POST` | `/upload` | `multipart/form-data` with field `pdf` | `{ message, chunks }` |
| `GET` | `/query` | `?q=your+question` | `string` (LLM answer) |
| `DELETE` | `/documents` | — | `{ message }` |

### Error Responses

All errors follow the format: `{ "error": "description" }`

| Status | Meaning |
|--------|---------|
| `400` | Bad request (missing fields, no file) |
| `401` | Not authenticated or invalid token |
| `404` | No documents found |
| `409` | Username already taken |
| `500` | Server error |

---

## Multi-Tenancy: How User Isolation Works

Each user's documents are stored in a **separate Pinecone namespace** derived from their MongoDB `_id`:

```
namespace = "user-" + userId
```

- **Upload**: chunks are stored in the user's namespace
- **Query**: similarity search is restricted to the user's namespace
- **Delete**: only the user's namespace is cleared

This means User A can never see, search, or retrieve User B's documents — even though they share the same Pinecone index.

---

## Configuration & Tuning

| Parameter | File | Default | Effect |
|-----------|------|---------|--------|
| `chunkSize` | `backend/index.js` | `500` | Characters per chunk. Larger = more context, less precision |
| `chunkOverlap` | `backend/index.js` | `100` | Overlap between chunks. Prevents splitting key info |
| `similaritySearch` k | `backend/index.js` | `3` | Number of chunks retrieved. More = more context, more tokens |
| `model` (embeddings) | `backend/index.js` | `gemini-embedding-001` | Embedding model |
| `model` (LLM) | `backend/index.js` | `gemini-2.0-flash` | Generation model |
| JWT expiry | `backend/middleware/auth.js` | `7d` | Token lifetime |

---

## Security Notes

- **Passwords** are hashed with bcrypt (10 salt rounds) — plaintext is never stored
- **JWTs** are signed with `JWT_SECRET` and expire after 7 days
- **`.env` is gitignored** — secrets never enter version control
- **File cleanup** — uploaded PDFs are deleted from disk immediately after processing
- **Namespace isolation** — each user's vectors are in a separate Pinecone namespace

> ⚠️ For production, also consider: HTTPS, rate limiting, CORS origin restrictions, token refresh, and input sanitization.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `ERESOLVE` on `npm install` | Use `npm install --legacy-peer-deps` |
| `MONGO_URI is not set` | Add your MongoDB connection string to `backend/.env` |
| Embedding dimension mismatch | Delete and recreate your Pinecone index if you change the embedding model |
| `No documents found` on `/query` | Upload a PDF first — the user's namespace is empty |
| CORS errors in browser | Backend runs on `:3000`, frontend on `:5173` — `cors()` is enabled |

---

## License

ISC

---

<div align="center">

Built with ◈ by VigilantDoc

</div>
