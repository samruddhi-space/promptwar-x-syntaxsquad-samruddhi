# Event Manager AI — The Agent Trio

<<<<<<< Updated upstream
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
=======
**Event Manager AI** is a hackathon project from **PromptWars × Syntax Squad**: a React dashboard backed by three coordinated Gemini agents that turn an event brief into a strategic plan, operational schedule, budget, checklist, and risk review.

## The problem

Planning an event means coordinating goals, attendees, schedules, budgets, people, equipment, and contingency plans. These decisions are interdependent: a venue constraint can affect the run of show, staffing, costs, accessibility, and backup options. Reviewing each item in isolation makes omissions and conflicts easy to miss.

## The solution

Organizers enter an event brief in the dashboard and receive a structured, editable plan produced by three specialist agents. The backend validates the generated plan, sends detected issues through a bounded revision loop, and returns the plan alongside validation findings and review history.

### Key features

- Event brief fields for type, date, format, location, budget, headcount, goals, and additional requirements.
- A three-agent planning workflow with structured JSON outputs.
- Six focused dashboard views: Overview, Strategy & Overview, Schedule, Budget, Checklist & Logistics, and Devil's Advocate.
- Editable schedule activities, budget categories, and checklist tasks, with client-side validation and progress indicators.
- Risk findings, severity summaries, suggested corrections, validation results, and correction history.
- Re-run review with local edits, or reset edits to the generated plan.
- Backend health and Gemini configuration status.
- Budget numbers are estimates; the app does not confirm vendor quotes, availability, or bookings.

## The agent trio

| Agent | Responsibility |
| --- | --- |
| **Mastermind** | Develops the event strategy: objectives, audience, theme, phases, milestones, assumptions, and high-level budget priorities. |
| **Workhorse** | Converts the strategy into a schedule, itemized budget, execution checklist, logistics, resources, and assumptions. It also revises its plan when given feedback. |
| **Devil's Advocate** | Reviews the strategy and execution plan for schedule, budget, venue, technical, accessibility, safety, and backup-plan risks; returns findings and mitigation suggestions. |

## Multi-agent architecture and workflow

1. The dashboard submits an event brief to `POST /api/events/plan`.
2. Express validates the brief and passes it to the plan orchestrator.
3. **Mastermind** creates a strategic plan.
4. **Workhorse** creates the first operational plan.
5. Backend validation checks required content, budget arithmetic and limits, schedule times and overlaps, and related constraints.
6. **Devil's Advocate** reviews the plan and validation findings.
7. If validation errors or review issues remain, **Workhorse** receives that feedback and revises the plan. The backend validates the revision and Devil's Advocate reviews it again. This correction loop runs at most **two** times.
8. The API returns the final plan, approval status, validation results, unresolved issues, agent activity, and revision history to the dashboard.

The three agents call Gemini through one shared client. The client retries transient Gemini errors up to three total attempts. If the primary request exhausts those attempts with a 503 and `GEMINI_FALLBACK_MODEL` is configured, it makes one request with that fallback model.

```mermaid
flowchart TD
    Organizer[Organizer] --> UI[React and Vite dashboard]
    UI -->|GET /api/health| Health[Express health route]
    UI -->|POST /api/events/plan| API[Express event route]
    API --> Input[Event input validation]
    Input --> Orchestrator[Plan orchestrator]

    Orchestrator --> Mastermind[Mastermind]
    Orchestrator --> Workhorse[Workhorse]
    Orchestrator --> Advocate[Devil's Advocate]
    Mastermind --> GeminiClient[Shared Gemini client]
    Workhorse --> GeminiClient
    Advocate --> GeminiClient
    GeminiClient --> Gemini[Google Gemini API]

    Mastermind --> Workhorse
    Workhorse --> Validation[Backend plan validation]
    Validation --> Advocate
    Advocate --> Decision{Approved and valid?}
    Decision -->|Yes, or revision limit reached| Result[Plan and review result]
    Decision -->|No, revisions remain| Revision[Workhorse revises from feedback]
    Revision --> Validation
    Result --> API
    API --> UI
```

## Technology stack

Versions below are taken from the project package manifests.

| Area | Technologies |
| --- | --- |
| Frontend | React `^19.3.1`, React DOM `^19.3.1`, Vite `^6.3.5`, JavaScript ES modules, CSS |
| Backend | Node.js, Express `^4.21.2`, CORS `^2.8.5`, dotenv `^16.4.7` |
| AI integration | Google Gemini through `@google/genai` `^3.8.0` |
| Testing | Node.js built-in test runner (`node:test`) |

The installed Gemini SDK requires **Node.js 22 or later**. No database layer is configured in the current code. Gemini usage and any applicable billing are governed by your Google AI project; check its current limits and terms.

## Prompt engineering

The live system instructions and agent request construction are in these source modules:

- [Mastermind runtime agent](./server/src/agents/mastermindAgent.js)
- [Workhorse runtime agent](./server/src/agents/workhorseAgent.js)
- [Devil's Advocate runtime agent](./server/src/agents/devilsAdvocateAgent.js)
- [Shared JSON schemas](./server/src/agents/schemas.js)

The corresponding Markdown files describe each agent's role, inputs, outputs, and prompt design:

- [Mastermind prompt notes](./prompts/mastermind.md)
- [Workhorse prompt notes](./prompts/workhorse.md)
- [Devil's Advocate prompt notes](./prompts/devils-advocate.md)

The runtime agents request JSON matching their schemas. The backend parses and validates their outputs before returning the result.

## Copy-ready sample event brief

Use the title, type, date, location, budget, and attendee count in the matching form fields. Select **Other** for Event Type and enter “International Technology Conference”. Set the format to **In-Person**. Paste the following into Goals & Overview and Additional Requirements, splitting it between the two fields if preferred:

```text
Plan the following event:

Event: Global AI Innovation Summit 2027
Type: International Technology Conference
Date: 15 January 2027
Location: University Convention Centre, Pune
Format: In-person, with a virtual backup for international speakers
Budget: ₹2,00,000 INR
Attendees: 250

The summit needs 12 speakers, including 3 international speakers; keynote talks, panel discussions, and AI workshops; and 15 startup stalls. Plan lunch and refreshments for all 250 attendees, registration, certificates, and staffing for 20 volunteers.

The venue has two halls but only one projector. Account for equipment sharing or scheduling, room transitions, and the risk of projector failure. Include a virtual backup for international speakers. Include accessibility provisions and medical support.

Create a detailed, non-overlapping event-day schedule that finishes by 6:00 PM. Include an itemized INR budget with estimated vendor and supplier costs, a contingency reserve, and a clear total that stays within the budget. List practical logistics, owners, and preparation tasks. Identify key risks and provide specific mitigations and backup plans.

Treat all costs as estimates, not quotes. Do not claim that vendors, venues, or services are booked or confirmed. State assumptions that the organizer must verify.
```

## Installation and local setup

### Prerequisites

- Node.js 22 or later and npm.
- A Gemini API key configured locally for plan generation.

### Windows PowerShell

From the repository root:

```powershell
Set-Location .\server
npm.cmd ci
Copy-Item .env.example .env
```

Open `server/.env` and set `GEMINI_API_KEY` locally. Do not commit this file or paste the key into source, logs, or this README. PowerShell users can use `npm.cmd` if the system's execution policy blocks `npm.ps1`.

Install frontend dependencies:

```powershell
Set-Location ..\client
npm.cmd ci
```

### macOS, Linux, and other Unix-like shells

From the repository root:

```sh
cd server
npm ci
cp .env.example .env
```

Set `GEMINI_API_KEY` in `server/.env`, then install frontend dependencies:

```sh
cd ../client
npm ci
```

### Environment variables

`server/.env.example` is the template for the backend's local environment:

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend port; defaults to `5000`. |
| `CLIENT_URL` | Allowed frontend origin for CORS; defaults to `http://localhost:5173`. |
| `GEMINI_API_KEY` | Required Gemini API key. Keep it private and out of version control. |
| `GEMINI_MODEL` | Primary model. The checked-in example uses `gemini-3.5-flash-lite`; the code has the same default if this variable is omitted. |
| `GEMINI_FALLBACK_MODEL` | Optional fallback model. It is not preconfigured; set it only to a model available to your API key. The client tries it once only after the primary exhausts its three attempts with a final 503 response. |

For a deployed frontend, `VITE_API_BASE_URL` can be set at **frontend build time** to the backend origin. When unset during local development, Vite proxies `/api` requests to `http://localhost:5000`.

## Run the application

Start the backend in **Terminal 1**:

```sh
cd server
npm run dev
```

Start the frontend in **Terminal 2**:

```sh
cd client
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`). The backend listens on port `5000` by default. The API exposes `GET /api/health` and `POST /api/events/plan`.

## Tests and other project commands

Run the backend test suite:

```sh
cd server
npm test
```

**Verified for this README:** all **26 backend tests pass**.

Frontend commands, from `client/`:

```sh
npm run lint
npm run build
npm run preview
```

## Project structure

```text
event-manager-ai/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       ├── components/       # Event form, agent pipeline, and plan tabs
│       ├── services/api.js   # Health and plan API requests
│       └── utils/            # Client-side validation and sample brief
├── server/
│   ├── .env.example
│   ├── index.js              # Backend entry point
│   ├── package.json
│   ├── src/
│   │   ├── agents/           # Three agents and JSON schemas
│   │   ├── config/env.js
│   │   ├── orchestrator/     # Sequential plan and revision workflow
│   │   ├── routes/
│   │   ├── services/geminiClient.js
│   │   ├── utils/
│   │   └── validation/
│   └── tests/
├── prompts/                  # Agent role and prompt-design notes
├── LICENSE
└── README.md
```

## Deployment

The repository does not include provider-specific deployment configuration or fixed deployment URLs. Use the URLs assigned by your hosting providers; do not put credentials in frontend environment variables.

### Frontend: Netlify or Vercel

1. Set the project/root directory to `client/`.
2. Use `npm run build` as the build command and `dist/` as the output directory.
3. Set `VITE_API_BASE_URL` in the hosting provider's build environment to the deployed backend origin. Vite embeds this value during the build, so rebuild after changing it.
4. Set the backend's `CLIENT_URL` to the exact deployed frontend origin so the existing CORS configuration allows requests.

### Backend: Google Cloud Run

1. Deploy from the `server/` source directory using the Cloud Run source deployment flow (the backend's start script is `npm start`).
2. Ensure the build/runtime uses Node.js 22 or later. Cloud Run provides the `PORT` environment variable; the server listens on `PORT` and falls back to `5000` locally.
3. Configure `GEMINI_API_KEY` as a Secret Manager-backed environment variable. Configure `GEMINI_MODEL`, optional `GEMINI_FALLBACK_MODEL`, and `CLIENT_URL` in the service environment.
4. Set the frontend's `VITE_API_BASE_URL` to the Cloud Run service URL assigned during deployment, then rebuild and redeploy the frontend.
5. Choose the Cloud Run authentication/access policy deliberately. The application does not implement user accounts or an application-level authentication layer.

## Future improvements

Potential next steps—not current features—include user accounts and persistent plans, collaboration, calendar or vendor integrations, background generation with progress updates, and production monitoring and rate limiting.

## Hackathon credits

Built for **PromptWars × Syntax Squad**. The project brings together frontend event planning, Gemini-powered multi-agent orchestration, structured validation, and risk-focused review in one workspace.
>>>>>>> Stashed changes
