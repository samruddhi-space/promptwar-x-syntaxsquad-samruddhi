# Event Manager AI — The Agent Trio

An AI-powered event planning assistant built for the **PromptWars × Syntax Squad** hackathon. It uses three specialized Google Gemini AI agents to transform event requirements into a structured, reviewed execution plan.

## 🚀 Live Demo

- **Frontend:** https://promptwar-x-syntaxsquad-samruddhi.netlify.app/
- **GitHub Repository:** https://github.com/samruddhi-space/promptwar-x-syntaxsquad-samruddhi
- **Backend:** Deployment in progress.

> The application requires a valid Gemini API key configured on the backend to generate event plans. Never expose your API key in frontend code or commit it to GitHub.

---

## 💡 What Does It Do?

Event Manager AI simplifies event planning through a collaborative multi-agent workflow.

Users provide their event requirements, and three specialized AI agents work together to create, execute, review, and improve an event plan.

### Meet the Three AI Agents

| Agent | Role | Responsibility |
|---|---|---|
| 🧠 Mastermind | Strategist | Analyzes event requirements and creates the strategic blueprint. |
| ⚙️ Workhorse | Executor | Generates schedules, checklists, budget breakdowns, and logistics. |
| 😈 Devil's Advocate | Reviewer | Identifies risks, missing tasks, budget concerns, and scheduling conflicts. |

### 🔄 How the Agent Workflow Works

1. **Mastermind:** Analyzes event requirements and creates the strategic plan.
2. **Workhorse:** Converts the strategy into an actionable execution plan.
3. **Devil's Advocate:** Critically reviews the plan and identifies potential problems.
4. **Validation:** The backend validates the generated plan and checks for issues.
5. **Correction Loop:** If problems are identified, feedback is sent to Workhorse for revisions.
6. **Final Review:** Devil's Advocate reviews the revised plan again.

The correction process supports up to **two iterations**, helping improve the plan before the final response.

The application returns the final plan, approval status, unresolved issues, validation results, correction history, and agent activity.

---

## 🛠️ Tech Stack

**Frontend**
- React 19
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- REST API

**AI Integration**
- Google Gemini API
- `@google/genai` SDK
- Multi-agent orchestration

**Testing**
- Node.js built-in test runner

---

## 📁 Project Structure

```text
event-manager-ai/
│
├── client/
│   └── src/
│       ├── components/
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       └── App.css
│
├── server/
│   ├── src/
│   │   ├── agents/
│   │   │   ├── mastermindAgent.js
│   │   │   ├── workhorseAgent.js
│   │   │   ├── devilsAdvocateAgent.js
│   │   │   └── schemas.js
│   │   │
│   │   ├── orchestrator/
│   │   │   └── planEventOrchestrator.js
│   │   │
│   │   ├── routes/
│   │   │   ├── eventRoutes.js
│   │   │   └── healthRoutes.js
│   │   │
│   │   ├── services/
│   │   ├── validation/
│   │   ├── config/
│   │   └── utils/
│   │
│   ├── tests/
│   ├── .env.example
│   ├── index.js
│   └── package.json
│
├── prompts/
│   ├── README.md
│   ├── mastermind.md
│   ├── workhorse.md
│   └── devils-advocate.md
│
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js (version 22 or later)
- npm
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/samruddhi-space/promptwar-x-syntaxsquad-samruddhi.git

cd promptwar-x-syntaxsquad-samruddhi
```

### 2. Set Up the Backend

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Open `server/.env` and configure the environment variables:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=
```

Replace `your_gemini_api_key` with your actual Gemini API key.

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Set Up the Frontend

Open a second terminal from the project root:

```powershell
cd client
npm install
npm run dev
```

Open the local Vite URL shown in the terminal, normally:

`http://localhost:5173`

### 4. Frontend API Configuration

For local development, the frontend uses the relative API path.

When deploying the frontend separately from the backend, configure:

```env
VITE_API_BASE_URL=https://your-backend-url
```

Do not put your Gemini API key in a frontend environment variable.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks backend health and Gemini configuration status. |
| POST | `/api/events/plan` | Validates event details and executes the three-agent planning workflow. |

The event planning endpoint returns structured information including:

- Strategic event blueprint
- Final execution plan
- Agent review and approval status
- Unresolved issues
- Backend validation results
- Correction history
- Agent activity and execution metadata

---

## 🧪 Running Tests

From the `server` directory:

```bash
npm test
```

The backend tests use Node.js's built-in test runner.

---

## 📚 Agent Prompt Documentation

The individual agent prompts are maintained separately:

- [Mastermind Prompt](./prompts/mastermind.md)
- [Workhorse Prompt](./prompts/workhorse.md)
- [Devil's Advocate Prompt](./prompts/devils-advocate.md)

---

## 🔐 Security

- Keep your `.env` file private.
- Never commit API keys or credentials.
- Store Gemini credentials only in backend environment variables.
- Configure `CLIENT_URL` to match your deployed frontend origin.
- Configure `VITE_API_BASE_URL` when the frontend and backend use separate origins.

---

## 👥 Team

**Built by Syntax Squad**  
For the **PromptWars × Syntax Squad Hackathon**.

---

*Turning event planning into a collaborative AI-powered workflow.*
