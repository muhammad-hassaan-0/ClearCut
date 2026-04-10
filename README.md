# AI Background Remover (Full Stack)

This project now contains:

- `backend`: FastAPI service that removes image backgrounds using `rembg`
- `frontend`: Next.js web app for upload, preview, and download

## 1) Run Backend API

From project root:

```bash
uv sync
uv run uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

If you are already inside `backend/`, use this instead:

```bash
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Health check:

```bash
curl http://localhost:8000/health
```

## 2) Run Frontend

From project root:

```bash
cd frontend
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## API Endpoint

- `POST /api/remove-bg`
- Form field: `file` (image upload)
- Returns: transparent PNG (`image/png`) with `Content-Disposition` download filename

## Notes

- Default allowed frontend origins are `http://localhost:3000` and `http://127.0.0.1:3000`.
- To customize CORS, set `CORS_ORIGINS` as a comma-separated list.
- Max upload size is 20MB.
- Backend preloads the quality model at startup to reduce first request latency.
- The app now supports two modes:
	- `quality` (default, better cutout edges): model `u2net`
	- `speed` (faster): model `u2netp`
- Optional overrides:
	- `REMBG_MODEL_QUALITY` to change the quality model
	- `REMBG_MODEL_SPEED` to change the speed model
