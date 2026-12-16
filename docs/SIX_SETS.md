# Six implementation sets

## Person 1 — Frontend (Sets 1–3)
1. Foundation/dashboard: Vite app, shell, navigation, KPIs, alerts, responsive styling.
2. Orbital visualization: replace the 2D placeholder with Three.js/Cesium, add object filters and details.
3. AI assistant UI: chat experience, recommendation cards, API integration and frontend QA.

## Person 2 — Backend/intelligence (Sets 4–6)
4. Backend/data: FastAPI, database, TLE ingestion/parser, simulated sensor endpoint.
5. Risk/AI: orbit propagation, closest-approach screening, risk scoring, chatbot provider adapter.
6. Autonomous simulation/integration: maneuver simulation, delayed-comms mode, end-to-end tests and deployment.

## Definition of done for every set
- Code runs locally.
- No secrets committed.
- A short README note describes new environment variables/endpoints.
- At least one manual test or automated test is performed.
- Changes are pushed to the set branch and merged to `main` only after review.
