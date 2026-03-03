# AI Memory Platform POC

A runnable POC with:

- **FastAPI backend** (`backend/`)
- **Postgres + pgvector** (`docker-compose.yml`)
- **Next.js frontend** (`frontend/`)

## Can I run this from browser-only access?

Yes—if you only have browser access, deploy it to a cloud platform (e.g. **Railway** or **Render**) and open the deployed frontend URL. You do **not** need localhost for that workflow.

## Local Run (Docker, easiest)

```bash
cp .env.example .env
docker compose up --build -d
```

Then open:

- Frontend: `http://localhost:3000`
- Backend docs: `http://localhost:8000/docs`

Stop:

```bash
docker compose down
```

## Local Run (without Docker for app processes)

1) Start DB only:

```bash
docker compose up -d db
```

2) Run backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e .
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

3) Run frontend:

```bash
cd frontend
npm install
npm run dev
```

## How to test it

After backend is running on `http://localhost:8000`:

```bash
./scripts/smoke_test.sh
```

Manual checks:

```bash
curl http://localhost:8000/health
curl -X POST http://localhost:8000/memories -H 'Content-Type: application/json' -d '{"user_id":"demo-user","content":"I like black coffee"}'
curl "http://localhost:8000/memories?user_id=demo-user&limit=10"
curl "http://localhost:8000/search?q=coffee&user_id=demo-user&limit=5"
```

## Browser-only deploy options

### Option A: Railway (simple)

1. Push this repo to GitHub.
2. In Railway, create a new project from GitHub repo.
3. Add 3 services:
   - `db`: PostgreSQL with pgvector image (or Postgres + `CREATE EXTENSION vector`).
   - `backend`: deploy from `backend/` using Dockerfile.
   - `frontend`: deploy from `frontend/` using Dockerfile.
4. Set env vars:
   - Backend: `DATABASE_URL`, `VECTOR_DIM=8`
   - Frontend: `NEXT_PUBLIC_API_BASE=<your backend public URL>`
5. Open frontend public URL in browser.

### Option B: Render

Same architecture: Postgres + backend web service + frontend web service, with `NEXT_PUBLIC_API_BASE` pointing to backend URL.

## Frontend install troubleshooting (`npm install`)

If `npm install` fails (e.g. `403 Forbidden`):

```bash
npm config set registry https://registry.npmjs.org/
npm config delete proxy
npm config delete https-proxy
npm cache clean --force
cd frontend
npm install
npm ping --registry=https://registry.npmjs.org/
```

## API Endpoints

- `GET /health`
- `POST /memories` with `{ "user_id": "demo", "content": "..." }`
- `GET /memories?user_id=demo&limit=50`
- `GET /search?q=...&user_id=demo&limit=10`

## Notes

- Embeddings are deterministic and local (hash-based) for simple/offline POC operation.
- Replace embedding generation with a model/provider for production.
