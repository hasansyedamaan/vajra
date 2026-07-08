# Project Vajra (वज्र) — Complete Summary

> **What is Vajra?**
>
> Vajra is an AI-powered platform that helps **citizens** detect and fight cyber fraud, and helps **law enforcement** track, predict, and stop scams before they spread. Think of it as a digital shield for the public and a command center for the police — all in one system.

---

## Table of Contents

1. [Big Picture — What Does Vajra Do?](#1-big-picture--what-does-vajra-do)
2. [Who Uses Vajra?](#2-who-uses-vajra)
3. [Project Structure — Files &amp; Folders](#3-project-structure--files--folders)
4. [The Frontend — What You See in the Browser](#4-the-frontend--what-you-see-in-the-browser)
5. [The Backend — The Engine Under the Hood](#5-the-backend--the-engine-under-the-hood)
6. [How Components Work (One by One)](#6-how-components-work-one-by-one)
7. [Workflow — How a Scam Gets Caught](#7-workflow--how-a-scam-gets-caught)
8. [Data Flow — Where Information Travels](#8-data-flow--where-information-travels)
9. [API Endpoints — Complete List](#9-api-endpoints--complete-list)
10. [Database — What Gets Saved](#10-database--what-gets-saved)
11. [How to Start the Project](#11-how-to-start-the-project)

---

## 1. Big Picture — What Does Vajra Do?

India saw **over 1.14 million cybercrime complaints** in 2023. "Digital Arrest" scams alone stole **₹1,776 crore** from citizens in just 9 months of 2024. Fake currency notes (FICN) are everywhere.

Vajra fights this on **two fronts**:

```mermaid
flowchart TB
    subgraph CITIZEN["🧑 Citizen Side"]
        CS[Call Simulator - practice spotting scams]
        AT[Acoustic Scanner - detects robo-calls & voice deepfakes]
        IC[Interrogation Co-Pilot - guides you to stall scammers]
        LS[Link & APK Sandbox - checks if a link or file is safe]
        PT[Payment Tracer - traces suspicious UTR payments]
        CH[Vajra Chat AI - ask anything about scams]
    end

    subgraph POLICE["👮 Law Enforcement Side"]
        DM[Dashboard - shows live stats & KPIs]
        GM[Predictive Geo Map - shows fraud hotspots on India map]
        HM[Predictive Heatmap - state-by-state fraud risk]
        NT[Network Graph - visual map of fraud rings]
        AT2[Alert Ticker - live scrolling alerts]
        RC[Regional Risk Chart - projected fraud trends]
    end

    subgraph ENGINE["⚙️ Backend Engine"]
        API[FastAPI Server - handles all requests]
        DB[(SQLite Database - stores fraud rings, reports, accounts)]
        ML[ML Model - TF-IDF + AI to detect scam language]
        LLM[LLM Providers - Gemini / Mistral for smart chat]
        WS[WebSocket - pushes live alerts to browser]
        BANK[mock Bank API - simulates UTR tracing]
    end

    CITIZEN -->|HTTP calls| ENGINE
    POLICE -->|HTTP calls & WebSocket| ENGINE
    ENGINE -->|predictions| ML
    ENGINE -->|chat responses| LLM
    ENGINE -->|UTR lookups| BANK
```

### Simple Explanation

- **Citizens** (you and me) use tools to check if a call, message, link, or payment is a scam — before losing money.
- **Police / Law Enforcement** (LEA) see a dashboard with maps, charts, and live alerts showing where fraud is happening and which gangs are involved.
- **The Engine** (backend server) connects everything — it stores data, runs AI models, talks to Google/Mistral AI, and sends live updates.

---

## 2. Who Uses Vajra?

| Person                         | What They Do                                                        | Pages They Visit                      |
| ------------------------------ | ------------------------------------------------------------------- | ------------------------------------- |
| **Citizen**              | Check if a call, message, or link is a scam. Chat with AI for help. | `/demo/citizen`, `/demo/llm-chat` |
| **Police Officer / LEA** | Monitor fraud across India, see maps, track gangs, freeze accounts. | `/dashboard`                        |
| **Developer**            | Runs the backend + frontend servers, checks APIs.                   | All pages                             |

---

## 3. Project Structure — Files & Folders

```
prototype/
│
├── frontend/                  ← The website (Next.js + React + Tailwind)
│   ├── src/
│   │   ├── app/               ← Pages (home, dashboard, citizen demo, LLM chat)
│   │   │   ├── page.tsx          → Splash screen (animated loading)
│   │   │   ├── layout.tsx        → Main layout (fonts, background)
│   │   │   ├── globals.css       → Global styles, animations, utility classes
│   │   │   ├── dashboard/        → LEA Command Center (KPI cards, maps, alerts)
│   │   │   └── demo/
│   │   │       ├── citizen/      → Citizen Safety Suite (all citizen tools)
│   │   │       └── llm-chat/     → Vajra Public Safety AI chat
│   │   ├── components/       ← 17 reusable UI components
│   │   └── lib/
│   │       └── api.ts         ← Helper to talk to backend
│   ├── public/                ← Images (logo, maps)
│   ├── tailwind.config.ts     ← Tailwind theme colors, fonts
│   └── next.config.js         ← Next.js config (API proxy)
│
├── backend/                   ← The server (FastAPI + Python)
│   ├── main.py                ← Server startup, WebSocket, router mounts
│   ├── database.py            ← SQLite database setup
│   ├── seed.py                ← Creates sample fraud rings & reports
│   ├── train_model.py         ← Trains the ML model on 5000 scam examples
│   ├── mock_bank_api.py       ← Fake bank API for demo (port 8001)
│   ├── models/
│   │   ├── schemas.py         ← Data types (what info looks like)
│   │   ├── model.joblib       ← The trained AI model file
│   │   └── keyword_map.joblib  ← Scam-related keywords
│   ├── routers/               ← API endpoint definitions
│   │   ├── citizen.py         → /api/v1/citizen/...
│   │   ├── lea.py             → /api/v1/lea/...
│   │   └── live_tracer.py     → /api/v1/live-trace
│   ├── app/api/               ← More API endpoints
│   │   ├── llm.py             → /api/v1/llm/chat (streaming AI chat)
│   │   ├── sandbox.py         → /api/v1/sandbox/analyze
│   │   └── analytics.py       → /api/v1/predictive-trends
│   └── services/              ← Business logic
│       ├── ml_service.py      ← ML model: predicts if text is a scam
│       ├── llm_service.py     ← LLM: analyzes transcripts & currency images
│       └── mock_data.py       ← Generates stats, graph data, alerts from DB
│
├── docker-compose.yml         ← Run everything with one command
├── start.ps1                  ← Windows startup script
├── start.sh                   ← Mac/Linux startup script
└── summary.md                 ← This file!
```

---

## 4. The Frontend — What You See in the Browser

### 4.1 Pages (Routes)

```mermaid
flowchart LR
    A["/ <br> Splash Screen"] -->|auto-redirect 2.6s| B["/dashboard <br> LEA Command Center"]
    A --> C["/demo/citizen <br> Citizen Safety Suite"]
    A --> D["/demo/llm-chat <br> Vajra Chat AI"]
```

### 4.2 All Components — Quick Reference

| #  | Component                       | What It Does                                                                     |
| -- | ------------------------------- | -------------------------------------------------------------------------------- |
| 1  | **AnimatedBackground**    | Draws floating particles on canvas — the page background                        |
| 2  | **Sidebar**               | Navigation menu on the left side — links to all pages                           |
| 3  | **KPICard**               | Shows a big number that counts up (e.g., "₹4.2 Cr saved")                       |
| 4  | **ThreatTicker**          | A scrolling list of live fraud alerts (12 scenarios on loop)                     |
| 5  | **PredictiveGeoMap**      | India map with colored heat blobs showing where fraud is projected to spike      |
| 6  | **PredictiveHeatmap**     | State-by-state choropleth map (darker = more fraud)                              |
| 7  | **RegionalRiskChart**     | Line chart showing fraud trends over months for 6 states                         |
| 8  | **NetworkGraph**          | Spider-web diagram showing fraud rings, bank accounts, phones connected together |
| 9  | **LiveAlertFeed**         | Real-time alert cards that pop in via WebSocket                                  |
| 10 | **LivePaymentTracer**     | Enter a UTR number to trace where a payment went                                 |
| 11 | **CallSimulator**         | Practice call with 5 scam scenarios — the "scammer" talks to you                |
| 12 | **AcousticThreatScanner** | Records your microphone, analyzes if voice is real or AI/deepfake                |
| 13 | **InterrogationCoPilot**  | Shows legal questions to stall a scammer and collect evidence                    |
| 14 | **LinkAPKSandbox**        | Paste a URL or .apk filename to check if it's malicious                          |
| 15 | **CitizenShieldChat**     | Chat with AI about scams (digital arrest, counterfeit currency, etc.)            |
| 16 | **SlideOutPanel**         | A slide-out drawer showing fraud ring details and "Freeze Account" button        |

---

## 5. The Backend — The Engine Under the Hood

### 5.1 How the Server Starts

```mermaid
flowchart TD
    START[Server starts] --> INIT[Initialize SQLite database]
    INIT --> SEED{Any fraud rings<br>in database?}
    SEED -->|No| SEED_DATA[Run seed.py - create 5 fraud rings, 50 scam reports]
    SEED -->|Yes| SKIP[Skip seeding]
    SEED_DATA --> MODEL{ML model file exists?}
    SKIP --> MODEL
    MODEL -->|No| TRAIN[Train ML model on 5000 synthetic examples]
    MODEL -->|Yes| READY[Server is ready on port 8000]
    TRAIN --> READY
    READY --> WS_START[Start WebSocket alert broadcaster - sends alerts every 30 seconds]
    READY --> APIs[Listen for API calls on 14 endpoints]
```

### 5.2 Technology Stack

| Part           | Technology                             | What It Does                                                   |
| -------------- | -------------------------------------- | -------------------------------------------------------------- |
| Web framework  | **FastAPI** (Python)             | Handles all HTTP requests and WebSocket connections            |
| Database       | **SQLite** (file: `vajra.db`)  | Stores fraud rings, scam reports, bank accounts, phone numbers |
| ML model       | **TF-IDF + Logistic Regression** | Takes text, returns "is this a scam?" with confidence score    |
| AI chat        | **Gemini 2.5 Flash** (primary)   | Smart conversation about scams                                 |
| AI fallback    | **Mistral Large** (backup)       | If Gemini fails, Mistral handles the chat                      |
| AI last resort | **Pre-cached static advisories** | If both fail, returns a pre-written safety guide               |
| Mock bank API  | **FastAPI (port 8001)**          | Simulates a bank's UTR lookup system for demos                 |
| Frontend       | **Next.js 16 + React 18**        | The website framework                                          |
| Styling        | **Tailwind CSS**                 | Makes the UI look good                                         |
| Animations     | **Framer Motion**                | Smooth transitions, hover effects, loading animations          |
| Charts         | **Recharts + react-simple-maps** | Line charts, India map visualizations                          |
| Icons          | **Lucide React**                 | Small icons (shield, alert, mic, etc.)                         |

---

## 6. How Components Work (One by One)

### 6.1 🏠 Splash Screen (`/`)

- Shows Vajra logo, a "loading" progress bar fills up over ~2.6 seconds
- After loading, **automatically redirects** to `/dashboard`
- Fancy animations: floating particles, glowing ring, gradient background

### 6.2 📊 Dashboard — LEA Command Center (`/dashboard`)

**Layout:**

```
┌────────────────────────────────────────────────┐
│ KPICard  │ KPICard  │ KPICard  │ KPICard       │  ← 4 big stats
│ ₹4.2 Cr  │ 12       │ ₹1,776   │ 847           │
│ saved    │ rings    │ Crore    │ notes caught  │
├──────────┴──────────┴──────────┴───────────────┤
│ Predictive Geo Map (India)   │ Threat Ticker   │
│                              │ (scrolling      │
│                              │  alerts)        │
├──────────────────────────────┴─────────────────┤
│ Regional Risk Chart (line chart, 6 states)     │
├────────────────────────────────────────────────┤
│ Network Graph (fraud ring connections)         │
├────────────────────────────────────────────────┤
│ Live Alert Feed (WebSocket real-time)          │
└────────────────────────────────────────────────┘
```

**Data:**

- KPIs come from `GET /api/v1/lea/dashboard-stats` (queries SQLite)
- Geo map from `GET /api/v1/predictive-trends` (hardcoded NCRB data)
- Live alerts via `WebSocket /ws/alerts` (server pushes every 30 sec)

### 6.3 🗺️ Predictive Geo Map

```mermaid
flowchart LR
    A[Dashboard loads] --> B[GET /api/v1/predictive-trends]
    B --> C[Server returns 6 states data]
    C --> D[Map draws glowing heat blobs on each state]
    D --> E[Shows: Uttar Pradesh +63%, Telangana +47% ...]
    E --> F[Click a state → see hotspot cities + recommendations]
```

- Shows India map with **6 states** highlighted: Uttar Pradesh, Telangana, Karnataka, Maharashtra, Delhi, Rajasthan
- Colored circles (heat blobs) pulse and glow — bigger = more fraud
- Clicking shows fraud types, projected spike %, and recommended police actions

### 6.4 📈 Predictive Heatmap

- A **choropleth map** (states colored from light to dark) showing 30 states
- Darker color = more fraud cases
- Hover over a state → popup shows case count, hotspot cities
- Legend shows severity: Low (green) → Medium (yellow) → High (orange) → Critical (red)

### 6.5 🔗 Network Graph

```mermaid
flowchart TD
    A[GET /api/v1/lea/graph-data] --> B[Server queries DB: fraud rings, reports, accounts, phones]
    B --> C[Builds graph - nodes connected by edges]
    C --> D[Browser draws interactive force-directed graph]
    D --> E[Click a node → SlideOutPanel shows details]
    E --> F[Can click 'Freeze Account' button]
    F --> G[POST /api/v1/lea/freeze-account → updates DB]
```

- Visualizes fraud rings as a **web of connections**
- Each node is a person, phone number, bank account, or fraud ring
- Lines (edges) show who is connected to what
- **Click any node** → right panel slides out with details
- **Freeze Account** button on panel → marks account as frozen in database

### 6.6 📡 Live Alert Feed

- Connects to backend via **WebSocket** (`ws://server/ws/alerts`)
- Server sends a new alert every **30 seconds**
- Alerts pop into the feed with severity color: Critical (red), High (orange), Medium (yellow), Low (green)
- Each alert shows: type of fraud, location, amount involved, confidence score

### 6.7 📞 Call Simulator

```mermaid
flowchart TD
    A[User picks a scam scenario] --> B{5 scenarios: Customs, CBI, KYC, Lottery, Family Emergency}
    B --> C[Scammer dialogue appears - simulated call]
    C --> D{User picks response choices}
    D -->|Good choice| E[Threat level decreases]
    D -->|Bad choice| F[Threat level increases]
    E --> G[Feedback: 'You spotted the scam!']
    F --> H[Feedback: 'Be careful, this is red flag #3']
    G --> I[Final analysis with scam score]
    H --> I
```

- 5 pre-written scam scenarios that play out like a movie script
- The "scammer" talks (text + optional text-to-speech voice)
- You choose how to respond at each step
- At the end, get a **threat score** and analysis of what went wrong

### 6.8 🎤 Acoustic Threat Scanner

```mermaid
flowchart LR
    A[Click 'Start Scanning'] --> B[Browser asks for microphone permission]
    B --> C[Captures audio via Web Audio API]
    C --> D[Draws live waveform on canvas - FFT visualization]
    D --> E[Click 'Analyze Voice']
    E --> F[Returns simulated result: ~92-97% synthetic voice detected]
```

- Uses your **microphone** to record sound
- Draws a bouncing waveform visualization (like a music visualizer)
- **Simulated analysis** — always returns that the voice sounds ~92-97% AI/deepfake
- This is a demo tool to show how voice forensics would work

### 6.9 🗣️ Interrogation Co-Pilot

- A 4-stage tool that helps you **stall a scammer** on the phone
- Shows legal-sounding questions like: "Please share your badge number and station address"
- Tracks scammer's reaction: Aggressive, Hung Up, or Hesitated
- At the end, summarizes what you learned about the scammer
- Runs entirely in the **browser** — no backend needed

### 6.10 🔗 Link & APK Sandbox

```mermaid
flowchart LR
    A[Enter a URL or .apk filename] --> B[POST /api/v1/sandbox/analyze]
    B --> C{Server checks}
    C --> D[If URL: checks TLD, domain age, registrar, keywords]
    C --> E[If APK: checks permissions, certificate, C2 endpoints]
    D --> F[Returns trust score: Safe / Suspicious / Malicious]
    E --> F
    F --> G[Shows: trust gauge, findings list, simulated screenshot]
```

- Type in a website URL or an APK (Android app) filename
- Backend analyzes it (in a deterministic/demo way)
- Returns a **Trust Score** (0-100%) and list of suspicious findings
- Shows a "simulated screenshot" of what the malicious page looks like

### 6.11 💳 Live Payment Tracer

```mermaid
flowchart LR
    A[Enter UTR number or choose demo] --> B[POST /api/v1/trace-payment]
    B --> C[mock_bank_api on port 8001 looks up UTR]
    C --> D{3 demo UTRs exist}
    D -->|UTR-9999-DARREST| E[Critical - linked to 14 digital arrest cases]
    D -->|UTR-5555-FICN| F[High - micro-deposits in FICN zone]
    D -->|UTR-1111-SAFE| G[Low - verified retail profile, safe]
    D -->|Other| H[Random safe result generated]
    E --> I[Shows: bank name, branch, city, risk level, threat assessment]
    F --> I
    G --> I
    H --> I
```

- Enter a UTR (Unique Transaction Reference, like a payment receipt number)
- The mock bank API looks it up and returns:
  - Bank name, branch, city
  - Risk level (Critical / High / Low)
  - Threat assessment (why it's suspicious or safe)
- **3 demo UTRs** that always work: `UTR-9999-DARREST`, `UTR-5555-FICN`, `UTR-1111-SAFE`

### 6.12 💬 CitizenShield Chat — Vajra Public Safety AI

```mermaid
flowchart TD
    A[Choose category: Digital Arrest / Counterfeit / General] --> B[Type question or pick quick prompt]
    B --> C[POST /api/v1/llm/chat - streaming response]
    C --> D{Provider chain}
    D --> E[Try Gemini 2.5 Flash]
    E -->|Works| F[Stream tokens to chat]
    E -->|Fails| G[Try Mistral Large]
    G -->|Works| F
    G -->|Fails| H[Return pre-cached safety advisory]
    F --> I[Chat shows AI response with markdown formatting]
    I --> B
```

- **3 categories:** Digital Arrest, Counterfeit Currency, General Cyber Fraud
- **Quick prompts** — click buttons for common questions
- AI responds in a **streaming** fashion (text appears word by word, like ChatGPT)
- **3 layers of reliability:** Gemini → Mistral → Static fallback (never shows error)
- **Type-safe conversation** with different system prompts per category

### 6.13 🧮 KPICard

- Shows a big number with a label (e.g., "₹4.2 Cr" + "Capital Preserved")
- Number **counts up** from 0 when you load the page
- Has a colored accent bar at the bottom
- Hovering triggers a shimmer animation

### 6.14 📋 Threat Ticker

- A scrolling list of 12 pre-defined threat scenarios
- Cycles through them: pauses, scrolls down, pauses again
- Each card shows: title, description, severity badge, location, time
- Colors: Rose (critical), Amber (high), Emerald (safe)

---

## 7. Workflow — How a Scam Gets Caught

### Scenario 1: Citizen Gets a Suspicious Call

```mermaid
sequenceDiagram
    actor Citizen
    participant Browser as Vajra Website
    participant Backend as Backend Server
    participant ML as ML Model
    participant LLM as Gemini/Mistral AI

    Note over Citizen: Scammer calls claiming to be CBI officer
    Citizen->>Browser: Opens Call Simulator, selects "CBI Impersonation"
    Browser->>Citizen: Shows scammer dialogue
    Citizen->>Browser: Chooses response (e.g., "Let me verify your badge number")
    Browser->>Citizen: Feedback: "Good! Scammers hate verification"
    Browser->>Citizen: Final analysis: threat score, red flags spotted

    Citizen->>Browser: Opens Payment Tracer, enters UTR
    Browser->>Backend: POST /api/v1/trace-payment
    Backend->>Backend: Looks up UTR in mock bank API
    Backend->>Browser: Returns: CRITICAL - linked to fraud ring
    Browser->>Citizen: Shows bank details + threat assessment

    Citizen->>Browser: Opens Acoustic Scanner, records call
    Browser->>Browser: Captures audio, draws waveform
    Citizen->>Browser: Clicks "Analyze Voice"
    Browser->>Citizen: 94% synthetic voice detected

    Citizen->>Browser: Opens Interrogation Co-Pilot
    Browser->>Citizen: Shows 4-stage script to stall scammer
    Citizen->>Browser: Tracks scammer reaction: "Aggressive"
    Browser->>Citizen: Summary: scammer refused to share badge number

    Citizen->>Browser: Opens Vajra Chat AI
    Browser->>Backend: POST /api/v1/llm/chat - "I'm being digitally arrested!"
    Backend->>LLM: Send message with 'digital_arrest' category
    LLM->>Backend: Streams safety advice
    Backend->>Browser: Streams response tokens
    Browser->>Citizen: "Do not pay. Call 1930. File a cyber crime report."
```

### Scenario 2: Police Monitor Fraud Activity

```mermaid
sequenceDiagram
    actor Officer as Police Officer
    participant Browser as Dashboard
    participant Backend as Backend Server
    participant DB as SQLite Database

    Officer->>Browser: Opens /dashboard
    Browser->>Backend: GET /api/v1/lea/dashboard-stats
    Backend->>DB: Query resolved reports, active rings, amounts
    DB->>Backend: Returns counts
    Backend->>Browser: {total_threats_neutralized, active_fraud_rings, money_saved_today}
    Browser->>Officer: Shows 4 KPI cards with animated counters

    Browser->>Backend: GET /api/v1/predictive-trends
    Backend->>Browser: Returns 6-state fraud projection data
    Browser->>Officer: Draws India map with heat blobs

    Browser->>Backend: WebSocket /ws/alerts
    Backend->>Browser: Pushes new alert every 30 seconds
    Browser->>Officer: Alert cards pop into feed

    Officer->>Browser: Clicks fraud ring in Network Graph
    Browser->>Backend: GET /api/v1/lea/graph-data
    Backend->>DB: Query all fraud rings, reports, accounts, phones
    DB->>Backend: Returns connected data
    Backend->>Browser: {nodes, edges}
    Browser->>Officer: Shows connected graph, click node for details

    Officer->>Browser: Clicks "Freeze Account" on suspicious UPI ID
    Browser->>Backend: POST /api/v1/lea/freeze-account {upi_id}
    Backend->>DB: UPDATE bank_accounts SET status='frozen'
    DB->>Backend: Success
    Backend->>Browser: {success: true, status: 'frozen'}
    Browser->>Officer: Confirmation: "Account frozen successfully"
```

---

## 8. Data Flow — Where Information Travels

### 8.1 Complete Data Flow Diagram

```mermaid
flowchart TB
    subgraph BROWSER["🖥️ Browser (Frontend)"]
        PAGES[Pages: / /dashboard /demo/citizen /demo/llm-chat]
        COMP[17 Components]
        API_CLIENT[api.ts - fetch helper]
    end

    subgraph NETWORK["🌐 Network"]
        HTTP[HTTP/HTTPS requests]
        WS[WebSocket connection]
    end

    subgraph BACKEND["⚙️ Backend Server - port 8000 (FastAPI)"]
        ROUTERS[Routers - 14 endpoints]
        ML_SVC[ml_service.py - scam text prediction]
        LLM_SVC[llm_service.py - transcript & currency analysis]
        MOCK_DATA[mock_data.py - stats, graph, alerts]
        LLM_PROVIDERS[LLM Providers]
        DB[(SQLite - vajra.db)]
    end

    subgraph EXTERNAL["🌍 External Services"]
        GEMINI[Gemini 2.5 Flash]
        MISTRAL[Mistral Large]
        GROQ[Groq - llama3-70b]
        IFSC_API[Razorpay IFSC API]
    end

    subgraph MOCK_BANK["🏦 Mock Bank API - port 8001"]
        BANK_EP[POST /api/v1/trace-payment]
        UTR_TABLE[3 demo UTRs + fallback]
    end

    BROWSER -->|HTTP| HTTP
    BROWSER -->|WebSocket| WS
    HTTP -->|requests| ROUTERS
    WS -->|live alerts| ROUTERS
    ROUTERS -->|predict| ML_SVC
    ROUTERS -->|analyze| LLM_SVC
    ROUTERS -->|query| MOCK_DATA
    ROUTERS -->|chat| LLM_PROVIDERS
    MOCK_DATA -->|read/write| DB
    LLM_SVC -->|transcript| GROQ
    LLM_PROVIDERS -->|primary| GEMINI
    LLM_PROVIDERS -->|fallback| MISTRAL
    ROUTERS -->|live-trace IFSC| IFSC_API
    MOCK_BANK -->|UTR lookup| BANK_EP
    BROWSER -->|trace payment| MOCK_BANK
```

### 8.2 Where Each Component Gets Its Data

| Component             | Data Source                                | How                     |
| --------------------- | ------------------------------------------ | ----------------------- |
| KPICard               | `GET /api/v1/lea/dashboard-stats`        | HTTP fetch on page load |
| PredictiveGeoMap      | `GET /api/v1/predictive-trends`          | HTTP fetch on page load |
| PredictiveHeatmap     | Hardcoded 30-state data in component       | No backend call         |
| RegionalRiskChart     | Hardcoded monthly projection data          | No backend call         |
| NetworkGraph          | `GET /api/v1/lea/graph-data`             | HTTP fetch on page load |
| ThreatTicker          | 12 pre-defined scenarios in component      | No backend call         |
| LiveAlertFeed         | `WebSocket /ws/alerts`                   | Persistent connection   |
| LivePaymentTracer     | `POST /api/v1/trace-payment` (port 8001) | HTTP call on submit     |
| CallSimulator         | 5 pre-written scripts in component         | No backend call         |
| AcousticThreatScanner | Web Audio API + simulated analysis         | All in browser          |
| InterrogationCoPilot  | 4-stage script in component                | No backend call         |
| LinkAPKSandbox        | `POST /api/v1/sandbox/analyze`           | HTTP call on submit     |
| CitizenShieldChat     | `POST /api/v1/llm/chat` (SSE stream)     | HTTP streaming on send  |
| SlideOutPanel         | From NetworkGraph click data               | Passed via React state  |

---

## 9. API Endpoints — Complete List

### 9.1 Backend (port 8000)

| #  | Method | Path                                         | What It Does                                       | Data It Returns                                     |
| -- | ------ | -------------------------------------------- | -------------------------------------------------- | --------------------------------------------------- |
| 1  | GET    | `/`                                        | Welcome page with all endpoint links               | JSON with service info                              |
| 2  | GET    | `/health`                                  | Server health check                                | `{status: "healthy", timestamp}`                  |
| 3  | WS     | `/ws/alerts`                               | Real-time alert feed                               | Streaming JSON alerts every 30s                     |
| 4  | POST   | `/api/v1/citizen/analyze-audio-transcript` | Takes text → predicts if it's a scam              | `{is_scam, confidence, keywords, scam_type}`      |
| 5  | POST   | `/api/v1/citizen/analyze-currency`         | Takes image → checks if currency is fake          | `{is_counterfeit, confidence, anomalies}`         |
| 6  | GET    | `/api/v1/lea/dashboard-stats`              | Returns 6 KPI numbers for dashboard                | `{total_threats, active_rings, money_saved, ...}` |
| 7  | GET    | `/api/v1/lea/graph-data`                   | Returns fraud ring connections for network graph   | `{nodes[], edges[]}`                              |
| 8  | POST   | `/api/v1/lea/freeze-account`               | Freezes a mule bank account by UPI ID              | `{success, message, status}`                      |
| 9  | POST   | `/api/v1/live-trace`                       | Looks up IFSC code → returns bank branch details  | `{bank, branch, address, city, ifsc}`             |
| 10 | GET    | `/api/v1/llm/health`                       | Checks if AI providers (Gemini/Mistral) are online | `{google: "ok", mistral: "error"}`                |
| 11 | POST   | `/api/v1/llm/chat`                         | Sends message → streams AI reply (like ChatGPT)   | SSE stream of text tokens                           |
| 12 | POST   | `/api/v1/sandbox/analyze`                  | Analyzes URL or APK for safety                     | `{trust_score, risk_level, findings[]}`           |
| 13 | GET    | `/api/v1/predictive-trends`                | Returns 6-state fraud trend data                   | `{states[], trends[]}`                            |

### 9.2 Mock Bank API (port 8001)

| #  | Method | Path                      | What It Does                                      |
| -- | ------ | ------------------------- | ------------------------------------------------- |
| 14 | POST   | `/api/v1/trace-payment` | Looks up a UTR number → returns bank + risk info |

---

## 10. Database — What Gets Saved

Vajra uses **SQLite** (a single file called `vajra.db`). It has 4 tables:

```mermaid
erDiagram
    FRAUD_RINGS ||--o{ SCAM_REPORTS : has
    FRAUD_RINGS ||--o{ BANK_ACCOUNTS : has
    FRAUD_RINGS ||--o{ PHONE_NUMBERS : has

    FRAUD_RINGS {
        int id PK
        string name "e.g. Neo Cyber Syndicate"
        json phone_numbers "[+91-99999-11111, ...]"
        json upi_ids "[pay@upi, ...]"
        json locations "[Noida, Delhi]"
        string threat_level "HIGH / MEDIUM / LOW"
        datetime created_at
    }

    SCAM_REPORTS {
        int id PK
        string victim_name
        string victim_phone
        string scam_type "Digital Arrest / Lottery / KYC..."
        float amount_involved
        string status "Open / Resolved / Under Investigation"
        float confidence_score "0-100"
        int fraud_ring_id FK
        string location_lat
        string location_lng
        datetime reported_at
    }

    BANK_ACCOUNTS {
        int id PK
        string upi_id UNIQUE "user@upi"
        string account_holder
        string bank_name
        string status "active / frozen"
        int fraud_ring_id FK
        datetime flagged_at
    }

    PHONE_NUMBERS {
        int id PK
        string number UNIQUE "+91-99999-11111"
        boolean is_spoofed
        string carrier "VI / Airtel / Jio"
        int fraud_ring_id FK
        datetime flagged_at
    }
```

### Sample Data After Seeding

- **5 Fraud Rings**: Neo Cyber Syndicate, Dark Wire Network, Phantom Collectives, Crimson Digital Cartel, Shadow Grid Alliance
- **~15 Phone Numbers** (2-3 per ring), some marked as spoofed
- **~15 Bank Accounts** (2-3 per ring), linked via UPI IDs
- **50 Scam Reports** — random victims, cities across India, amounts ₹5,000 to ₹5,00,000, various statuses

---

## 11. How to Start the Project

### Option A: One Command (Docker)

```bash
docker-compose up
```

This starts both the backend (port 8000) and frontend (port 3000).

### Option B: Manual (Windows)

```powershell
.\start.ps1
```

### Option C: Manual (Mac/Linux)

```bash
./start.sh
```

### Option D: Step by Step

```bash
# Terminal 1 — Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2 — Mock Bank API (optional, for payment tracing)
cd backend
python mock_bank_api.py        # Starts on port 8001

# Terminal 3 — Frontend
cd frontend
npm install
npm run dev                     # Starts on port 3000
```

### What Happens on First Start

1. Server creates `vajra.db` (SQLite database)
2. Seeds 5 fraud rings, 15 bank accounts, 15 phone numbers, 50 scam reports
3. Trains ML model on 5,000 synthetic scam/legitimate text examples
4. Starts WebSocket alert broadcaster (sends alerts every 30 seconds)
5. Frontend is ready at `http://localhost:3000`

### Environment Variables (`.env` file in `backend/`)

```
GOOGLE_API_KEY=your_gemini_key      ← For Vajra Chat AI (CitizenShieldChat)
MISTRAL_API_KEY=your_mistral_key    ← Backup AI provider
MISTRAL_MODEL=mistral-large-latest
LLM_PROVIDER=google                 ← Which AI to use first
DATABASE_URL=sqlite:///./vajra.db
CORS_ORIGINS=*
```

---

## Visual Summary — The Complete Picture

```mermaid
flowchart TB
    subgraph USER["👤 User"]
        CIT[🧑 Citizen]
        LEA[👮 Police / LEA]
    end

    subgraph UI["🌐 Frontend (Next.js on port 3000)"]
        SPLASH[Splash Screen]
        DASH[LEA Dashboard]
        CITIZEN[Citizen Safety Suite]
        CHAT[Vajra Chat AI]
    end

    subgraph API["⚙️ Backend (FastAPI on port 8000)"]
        ROUTER[14 API Endpoints + WebSocket]
        ML[ML Model - TF-IDF + Logistic Regression]
        LLM_SVC[LLM Service - Groq]
        DB[(SQLite Database)]
    end

    subgraph AI["🤖 AI Providers"]
        GEM[Gemini 2.5 Flash]
        MIST[Mistral Large]
    end

    subgraph BANK_SIM["🏦 Mock Bank API (port 8001)"]
        MOCK[UTR Lookup Service]
    end

    CIT -->|/demo/citizen| CITIZEN
    CIT -->|/demo/llm-chat| CHAT
    LEA -->|/dashboard| DASH
    DASH -->|init| SPLASH

    CITIZEN -->|HTTP| ROUTER
    CHAT -->|SSE streaming| ROUTER
    DASH -->|HTTP + WebSocket| ROUTER

    ROUTER -->|predict scam| ML
    ROUTER -->|analyze transcript| LLM_SVC
    ROUTER -->|read/write| DB
    ROUTER -->|chat| GEM
    GEM -->|fallback| MIST
    ROUTER -->|trace payment| MOCK

    style CIT fill:#e8f5e9,stroke:#2e7d32
    style LEA fill:#e3f2fd,stroke:#1565c0
    style UI fill:#fff3e0,stroke:#e65100
    style API fill:#f3e5f5,stroke:#6a1b9a
    style AI fill:#e8eaf6,stroke:#283593
    style BANK_SIM fill:#fce4ec,stroke:#880e4f
    style DB fill:#f5f5f5,stroke:#616161
```

---

## Key Terms — Simple Definitions

| Term                          | Meaning                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------- |
| **UTR**                 | Unique Transaction Reference — a 12-digit number that identifies a bank payment      |
| **UPI**                 | Unified Payments Interface — India's instant payment system (GPay, PhonePe, Paytm)   |
| **IFSC**                | Indian Financial System Code — identifies a bank branch (e.g., SBIN0001234)          |
| **FICN**                | Fake Indian Currency Notes — counterfeit money                                       |
| **Digital Arrest**      | A scam where someone pretends to be police and says you'll be arrested unless you pay |
| **NCRB**                | National Crime Records Bureau — India's official crime statistics agency             |
| **LEA**                 | Law Enforcement Agency — police, cyber crime cell, etc.                              |
| **SSE**                 | Server-Sent Events — a way for the server to stream data to the browser in real time |
| **WebSocket**           | A two-way live connection between browser and server                                  |
| **TF-IDF**              | A technique that measures how important words are in a text — used by the ML model   |
| **Logistic Regression** | A simple AI that predicts "yes" or "no" (e.g., "is this a scam?")                     |
| **Sandbox**             | A safe environment to test suspicious files without risking your computer             |
| **Mule Account**        | A bank account used by criminals to receive stolen money                              |

---

> **Project Vajra:** AI-Powered Digital Public Safety & Predictive Threat Neutralization Platform
>
> Built with ❤️ for the safety of every citizen.
