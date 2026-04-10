# Clear Cut

Clear Cut is a full-stack AI image processing tool that removes photo backgrounds and returns production-ready transparent PNGs.

This project is designed to demonstrate professional engineering skills across frontend UX, backend API design, performance-minded processing, and clean developer experience.

## What This Project Showcases

- Full-stack architecture with clear frontend/backend separation.
- Practical AI integration using `rembg` model sessions.
- API design with input validation, error handling, CORS, and predictable response headers.
- Performance and reliability choices such as model warmup and bounded upload sizes.
- Mobile-first responsive UI with side-by-side preview workflow and optimized output handling.
- Production-minded conventions including environment-based configuration and health endpoints.

## Tech Stack

### Frontend

- Next.js 16 (App Router)
- React 19
- TypeScript
- CSS Modules

### Backend

- FastAPI
- Python 3.13
- rembg (U2Net family)
- Uvicorn

### Tooling

- npm (frontend scripts)
- uv (Python dependency and run workflow)
- ESLint (frontend code quality)

## Project Structure

```text
.
├── backend/
│   └── main.py               # FastAPI service
├── frontend/
│   ├── src/app/
│   │   ├── layout.tsx        # app metadata and global shell
│   │   ├── page.tsx          # upload and preview experience
│   │   └── page.module.css   # responsive UI styling
│   └── package.json
├── pyproject.toml
└── README.md
```

## Feature Highlights

- Background removal with two processing profiles:
	- `quality` mode for better edge retention.
	- `speed` mode for quicker response.
- Transparent PNG output with download-friendly filenames.
- Image validation and upload-size constraints (20MB max).
- Frontend output workflow optimized for mobile and desktop.
- Download action kept separate from preview container for stable layout behavior.

## API Contract

### `POST /api/remove-bg`

- Content type: `multipart/form-data`
- Fields:
	- `file`: image file
	- `mode`: `quality` or `speed`
- Success response:
	- `200 OK`
	- Body: PNG binary (`image/png`)
	- Header: `Content-Disposition` for filename
	- Header: `X-Processing-Mode` (`quality` or `speed`)

### `GET /health`

- Returns service liveness payload.

## Configuration

Environment variables supported by the backend:

- `CORS_ORIGINS`: comma-separated list of allowed origins.
- `REMBG_MODEL_QUALITY`: model for quality mode (default `u2net`).
- `REMBG_MODEL_SPEED`: model for speed mode (default `u2netp`).

## Local Development

### 1. Start backend

From repo root:

```bash
uv sync
uv run uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Optional health check:

```bash
curl http://localhost:8000/health
```

### 2. Start frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

## Engineering Focus

Clear Cut reflects practical product engineering priorities:

- UX clarity: clear upload-to-result journey.
- Predictable APIs: strict validation and descriptive errors.
- Performance awareness: startup model warmup and mode-specific processing.
- Maintainability: modular frontend styles and straightforward backend service layout.

## Next Improvements

- Drag-and-drop upload and batch processing.
- Auth and rate limiting for hosted usage.
- Background job queue for large-image workloads.
- Visual regression tests for responsive layout.

## Author Note

This project is intentionally scoped to highlight full-stack capability in AI-enabled product development, from API reliability to user-facing polish.
