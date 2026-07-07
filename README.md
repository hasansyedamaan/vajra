⚡ Project Vajra (वज्र)

AI-Powered Digital Public Safety & Predictive Threat Neutralization Platform

📌 Executive Summary

India registered over 1.14 million cybercrime complaints in 2023—a steep 60% surge from the previous year. Among these, "Digital Arrest" scams alone defrauded citizens of over ₹1,776 crore in the first nine months of 2024. Simultaneously, high-quality Fake Indian Currency Notes (FICN) continue to defeat manual detection at critical banking and retail junctions.

Project Vajra shifts the paradigm from reactive investigation to predictive threat neutralization. By establishing a multi-agency intelligence fusion engine, Vajra bridges Citizen Defense (Side A) and Law Enforcement Command Centers (Side B) into a single, unified, and highly responsive security loop.

🎨 Visual Identity: Crisp & Distinct Pastel

Project Vajra's UI is built on a custom "Crisp & Distinct Pastel" design system. To maximize cognitive focus during high-stress scenarios (like active scams), the UI features:

The Calm Base: A warm, off-white background (#F8FAFC) to minimize display fatigue.

Pure White Cards: Elevated surfaces with clean, thin borders (border-slate-200) and high-radius soft shadows to provide structural definition.

Maximum Contrasted Typography: Bold, modern headers utilizing Plus Jakarta Sans matched with ultra-dark slate text (text-slate-900) over pastel accents, ensuring 100% readability under any lighting.

🛠️ Key Architectural Features

Feature

Operational Focus

Technology Stack

Acoustic Threat Scanner

Live call analysis looking for synthetic voice profiles & emotional manipulation.

Web Audio API, Canvas, FFT Spectral Feature Extraction

Reverse-Interrogation Co-Pilot

Gamified dialog triggers helping citizens stall scammers and harvest tactical intelligence.

Web Speech Synthesis API, React State Engine

Zero-Trust Link & APK Sandbox

Drag-and-drop link and file verifier assessing domain registries & decompiled visual layouts.

Headless Scraping, Host-Location Matching, Vision Mock Engines

Predictive India Heatmap

3D dynamic spatial forecast engine mapping target areas and recommending police deployments.

react-simple-maps, d3-scale, NCRB Dataset Grounding

🧬 System Architecture & Data Flow

   [ CITIZEN-SIDE INTERACTION ]                    [ LAW ENFORCEMENT PORTAL ]
  
     ┌───────────────────────┐                      ┌───────────────────────┐
     │  Acoustic Scanner     │                      │ Predictive Heatmap    │
     │  Interrogation Pilot  │                      │ (NCRB Grounded Data)  │
     │  Zero-Trust Sandbox   │                      └───────────▲───────────┘
     └──────────┬────────────┘                                  │
                │ Real-Time Threat Signal                       │ Live Sync
                ▼                                               │
     ┌───────────────────────┐                      ┌───────────┴───────────┐
     │  FastAPI Intel Engine ◄──────────────────────►  Graph DB & Ledger    │
     │  (Streaming/Groq LLM) │                      │  (Trace UTR Node)     │
     └───────────────────────┘                      └───────────────────────┘


📊 NCRB Data Grounding & Geospatial Predictions

Rather than relying on static or synthetic mock indicators, the Predictive India Heatmap is programmatically calibrated on real crime density metrics from National Crime Records Bureau (NCRB) publications:

Uttar Pradesh: Highest volume anomaly tracker (~11,097 cases), primarily flagged for widespread high-density impersonation offenses under Section 66D of the IT Act. Noida and Lucknow are highlighted as target cellular-routing centers.

Telangana & Karnataka: High-density hubs (~5,024 and ~5,839 cases respectively), categorized heavily for financial cyber laundering and UPI money-mule activity.

🚦 Golden-Path Interactive Demo Scenarios

Our backend contains deterministic "Golden Path" transaction routers specifically mapped to walk evaluators through dynamic financial tracing pipelines:

UTR-9999-DARREST (Critical Danger Alert)

The Event: Pulls a complex money-mule layout routed straight into a regional Noida sector linked to 14 active digital arrest dossiers.

UTR-5555-FICN (Counterfeit Injection Alert)

The Event: Pulls a location matrix highlighting a high-volume retail branch in Agra, flagging unusual micro-deposit sequences representing counterfeit distribution.

UTR-1111-SAFE (Cleared Transit Verification)

The Event: Instantly resolves to a low-risk, verified commercial profile in Hyderabad, ensuring the system screens out false positives.

🚀 Installation & Setup

Prerequisites

Python 3.10 or higher

Node.js v18 or higher

A Groq API Key (or alternative OpenAI-compliant endpoint token)

1. Clone & Set Up Backend

git clone [https://github.com/yourusername/project-vajra.git](https://github.com/yourusername/project-vajra.git)
cd project-vajra/backend

# Install dependencies
pip install -r requirements.txt

# Configure your environmental credentials
export GROQ_API_KEY="gsk_your_groq_api_key_here"

# Spin up the FastAPI Server
uvicorn main:app --reload --host 0.0.0.0 --port 8000


2. Set Up Frontend

cd ../frontend

# Install node dependencies
npm install

# Run the development compilation environment
npm run dev


Open http://localhost:3000 to view the application in your browser.

🏛️ Legal & Compliance Framework

All reports and threat evaluations generated by Project Vajra conform to standard Indian evidentiary requirements:

Automatically drafts formal police First Information Reports (FIR) incorporating legal designations under Section 66D of the Information Technology Act and relevant extortion provisions of the Bharatiya Nyaya Sanhita (BNS).

Compiles bank asset freeze warrants under Section 102 of the CrPC/BNSS, ready for swift digital distribution to destination branches.

Built with care for public safety, digital trust, and smart city governance.
