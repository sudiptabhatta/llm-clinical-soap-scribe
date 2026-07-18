# Clinical Note Assistant — LLM Clinical SOAP Scribe

**Intelligent Clinical Scribing: A Large Language Model-Based System for Structured SOAP Documentation.**

Turn a raw doctor–patient conversation transcript into a structured clinical **SOAP note**
(Subjective, Objective, Assessment, Plan) using Retrieval-Augmented Generation over
biomedical literature, with an analytics dashboard to track usage and quality.

<p align="left">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-4.9-3178C6?logo=typescript&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-0.116-009688?logo=fastapi&logoColor=white">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white">
  <img alt="Pinecone" src="https://img.shields.io/badge/Pinecone-Vector%20DB-000000">
</p>

---

## 🎥 Demo
> ▶️ **[Watch the full demo on YouTube](https://youtu.be/57d_c00weFA)**

---

## ✨ Features

- **Google Sign-In** — secure authentication via Google OAuth 2.0 with JWT sessions.
- **Transcript → SOAP note** — paste a doctor–patient transcript and generate a validated
  SOAP note (Subjective, Objective, Assessment, Plan).
- **RAG over biomedical literature** — retrieves relevant context from a Pinecone vector
  store (embedded with the biomedical `S-PubMedBERT-MS-MARCO` model) to ground generation.
- **Multiple LLMs** — generate with **`gpt-4o`** or **`mistral-7b-instruct`**, selectable per note.
- **Editable notes** — review, edit, and save each SOAP section; browse and revisit past notes.
- **Approval workflow** — every generated note starts **unapproved by default**; clinicians can
  **approve/unapprove** a note after review, and the approval state is tracked (and surfaced in
  the analytics approval-rate metric).
- **Analytics dashboard** — notes over time, model usage, approval rate, response time by
  model, transcript/note length distributions, and term-frequency insights (Chart.js).

---

## 🏗️ Architecture

```
Browser
  │  (HTTPS)
  ▼
nginx ──► React SPA (static build)
  │
  └── /api/* ──► Express (core_service)  ──► MongoDB Atlas   (auth, notes, analytics)
                      │
                      └──► FastAPI (genAI_service) ──► OpenAI + Pinecone   (SOAP generation)
```

- **`frontend/`** — React + TypeScript + Tailwind SPA (auth, note generation, dashboard).
- **`backend/core_service/`** — Express 5 API: Google auth/JWT, note CRUD, analytics,
  MongoDB (Mongoose). Proxies SOAP generation to the GenAI service.
- **`backend/genAI_service/`** — FastAPI service exposing `POST /generate-soap`: RAG +
  LLM SOAP generation (LangChain, OpenAI, Pinecone, sentence-transformers).
- **`ingestion_scripts/`** — scripts to embed and load biomedical corpora (PubMed,
  MediSOAP) into Pinecone.
- **`notebooks/`** — experimentation and evaluation.

---

## 🛠️ Tech Stack

| Layer     | Technologies |
|-----------|--------------|
| Frontend  | React 18, TypeScript, Tailwind CSS, React Router, Chart.js, Axios, `@react-oauth/google` |
| Core API  | Node.js, Express 5, Mongoose (MongoDB Atlas), JWT, Passport (Google OAuth 2.0) |
| GenAI API | Python 3.12, FastAPI, LangChain, LLMs (`gpt-4o`, `mistral-7b-instruct`), Pinecone, sentence-transformers (PubMedBERT) |
| Infra     | nginx (reverse proxy + SSL), PM2, AWS EC2, Let's Encrypt |

---

## 🚀 Getting Started (Local Development)

### Prerequisites
- Node.js 20+, Python 3.12, a MongoDB Atlas cluster, and API keys for OpenAI & Pinecone.

### 1. Clone
```bash
git clone https://github.com/sudiptabhatta/llm-clinical-soap-scribe.git
cd llm-clinical-soap-scribe
```

### 2. GenAI service (FastAPI)
```bash
# from repo root
pip install pipenv && pipenv install        # uses Pipfile / Pipfile.lock
# create .env in the repo root:
#   OPENAI_API_KEY=...
#   OPENROUTER_API_KEY=...
#   PINECONE_API_KEY=...
pipenv run uvicorn backend.genAI_service.main:app --host 127.0.0.1 --port 8000
```

### 3. Core service (Express)
```bash
cd backend/core_service
npm install
# create backend/core_service/.env:
#   JWT_SECRET=...
#   GOOGLE_CLIENT_ID=...
#   CLIENT_URL=http://localhost:3000
#   DB_USER=...  DB_PASSWORD=...  DB_ADDRESS=...  DB_NAME=...
#   FASTAPI_SERVER_URL=http://127.0.0.1:8000
npm run dev        # starts on http://localhost:8080
```

### 4. Frontend (React)
```bash
cd frontend
npm install
# create frontend/.env:
#   REACT_APP_GOOGLE_CLIENT_ID=...
#   REACT_APP_NODE_API_URL=http://localhost:8080
npm start          # opens http://localhost:3000
```

> **Note:** All `.env` files are gitignored. Never commit secrets or your SSH key.

---

## ☁️ Deployment

A full, step-by-step production deployment guide (AWS EC2 free tier + nginx + HTTPS +
PM2) is available in **[DEPLOYMENT.md](./DEPLOYMENT.md)**.

---

## 📁 Project Structure

```
.
├── frontend/              # React + TypeScript SPA
├── backend/
│   ├── core_service/      # Express API (auth, notes, analytics)
│   └── genAI_service/     # FastAPI GenAI service (RAG + LLM)
├── ingestion_scripts/     # Load biomedical data into Pinecone
├── notebooks/             # Experiments & evaluation
├── Pipfile / Pipfile.lock # Python dependencies (pinned)
└── DEPLOYMENT.md          # Production deployment guide
```

---

## 📄 License

ISC © Sudipta Bhatta
