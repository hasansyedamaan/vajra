#!/bin/bash
set -e

echo "============================================"
echo "  Project Vajra - Digital Public Safety"
echo "  Starting all services..."
echo "============================================"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}Error: Python 3 is not installed${NC}"
    exit 1
fi

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    exit 1
fi

echo -e "${BLUE}[1/4] Installing Python dependencies...${NC}"
cd backend
python3 -m venv venv 2>/dev/null || true
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null || true
pip install -r requirements.txt -q
cd ..

echo -e "${BLUE}[2/4] Installing Node.js dependencies...${NC}"
cd frontend
npm install --silent
cd ..

echo -e "${BLUE}[3/4] Starting Backend (FastAPI)...${NC}"
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload --log-level info &
BACKEND_PID=$!
cd ..

echo -e "${BLUE}[4/4] Starting Frontend (Next.js)...${NC}"
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}  Services Running:${NC}"
echo -e "${GREEN}  Backend:  http://localhost:8000${NC}"
echo -e "${GREEN}  Frontend: http://localhost:3000${NC}"
echo -e "${GREEN}  API Docs: http://localhost:8000/docs${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo "Press Ctrl+C to stop all services"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
