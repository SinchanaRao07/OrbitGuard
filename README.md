# OrbitGuard — Space Debris Monitoring & Collision Decision Support

Frontend-first student project starter. This repository currently contains:
- React + TypeScript + Vite dashboard
- Responsive dark aerospace UI
- Mock orbital objects, collision alerts, and sensor status
- FastAPI backend with demo endpoints
- A clear seam for adding Three.js, real TLE propagation, and an AI provider

## Requirements
- Node.js 20+
- Python 3.10+

## Run frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Run backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs: http://localhost:8000/docs

## Important scope note
This is a simulation and decision-support prototype, not a certified flight-safety system.
Do not use its outputs to command real spacecraft. Collision probability and maneuver
recommendations require validated orbit determination, uncertainty propagation, and
operator review. The current backend uses clearly labelled demo data.

## Team workflow
See `docs/GITHUB_WORKFLOW.md` and `docs/SIX_SETS.md`.
