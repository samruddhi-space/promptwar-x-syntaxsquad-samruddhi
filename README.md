# Event Manager AI (`PromptWars × Syntax Squad`)

An AI-powered event planning workspace built for the **PromptWars × Syntax Squad** hackathon, designed around three collaborative Google Gemini AI agents.

> **Current status:** Project structure initialized. AI agent integration is not implemented yet.

## Tech Stack

- **Frontend:** React + Vite (`client/`)
- **Backend:** Node.js + Express (`server/`)
- **AI (Planned):** Google Gemini API

## AI Agents

The event planner coordinates three distinct agents (documented in [`prompts/`](./prompts/README.md)):

1. **Mastermind** ([`prompts/mastermind.md`](./prompts/mastermind.md)) — High-level strategy, goals, milestones, and budget allocation.
2. **Workhorse** ([`prompts/workhorse.md`](./prompts/workhorse.md)) — Concrete task lists, logistics checklists, and event-day schedules.
3. **Devil's Advocate** ([`prompts/devils-advocate.md`](./prompts/devils-advocate.md)) — Critical review, edge cases, risk analysis, and backup plans.

## Project Structure

```text
event-manager-ai/
├── client/                 # React + Vite frontend
├── server/                 # Node.js + Express backend
│   ├── .env.example        # Sample environment variables (do not commit .env)
│   ├── index.js            # Express server entry point
│   └── package.json
├── prompts/                # Documentation & prompt drafts for the 3 AI agents
│   ├── README.md
│   ├── mastermind.md
│   ├── workhorse.md
│   └── devils-advocate.md
├── .gitignore              # Node.js gitignore rules
├── LICENSE
└── README.md
```

## Getting Started

### 1. Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

Add your Gemini API key to `server/.env` once AI features are implemented. Never commit `.env` or hardcode API keys.

The server runs on `http://localhost:5000` by default and exposes `GET /api/health`.

### 2. Frontend (`client/`)

```bash
cd client
npm install
npm run dev
```

The Vite development server runs on `http://localhost:5173` by default.
