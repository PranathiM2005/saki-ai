# Single-port production/demo image: builds the React frontend, then bakes
# the static build into the Flask backend, which serves BOTH the UI and the
# API on one port (5000). This is what docker-compose.yml uses, so judges
# open exactly one URL.

# ---------- Stage 1: build the frontend ----------
FROM node:20-slim AS frontend-build
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
# Same-origin relative API calls ("/api/...") since UI and API share a port.
ENV VITE_API_BASE=""
RUN npm run build

# ---------- Stage 2: backend + bundled frontend ----------
FROM python:3.11-slim
WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ .
# app.py serves this folder (backend/static) as the SPA when present.
COPY --from=frontend-build /frontend/dist ./static

EXPOSE 5000
CMD ["python", "app.py"]
