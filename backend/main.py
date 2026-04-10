from functools import lru_cache
import os
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from rembg import new_session, remove

MAX_UPLOAD_SIZE_BYTES = 20 * 1024 * 1024
DEFAULT_CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
QUALITY_MODEL_NAME = os.getenv("REMBG_MODEL_QUALITY", "u2net")
SPEED_MODEL_NAME = os.getenv("REMBG_MODEL_SPEED", "u2netp")


def _get_cors_origins() -> list[str]:
    origins = os.getenv("CORS_ORIGINS")
    if not origins:
        return DEFAULT_CORS_ORIGINS
    return [origin.strip() for origin in origins.split(",") if origin.strip()]


@lru_cache(maxsize=4)
def _get_rembg_session(model_name: str) -> Any:
    return new_session(model_name)


app = FastAPI(title="Background Remover API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check() -> JSONResponse:
    return JSONResponse({"status": "ok"})


@app.on_event("startup")
async def warmup_model() -> None:
    # Warm quality model so first request does not pay full model load cost.
    _get_rembg_session(QUALITY_MODEL_NAME)


@app.post("/api/remove-bg")
async def remove_background(
    file: UploadFile = File(...),
    mode: str = Form("quality"),
) -> Response:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a valid image file.")

    input_data = await file.read()
    if not input_data:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(input_data) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="File is too large. Maximum supported size is 20MB.",
        )

    selected_mode = mode.strip().lower()
    if selected_mode not in {"quality", "speed"}:
        raise HTTPException(status_code=400, detail="Mode must be 'quality' or 'speed'.")

    model_name = QUALITY_MODEL_NAME if selected_mode == "quality" else SPEED_MODEL_NAME

    try:
        output_data = remove(input_data, session=_get_rembg_session(model_name))
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to remove background: {exc}",
        ) from exc

    file_stem = (file.filename or "result").rsplit(".", maxsplit=1)[0]
    headers = {
        "Content-Disposition": f'attachment; filename="{file_stem}-no-bg.png"',
        "Cache-Control": "no-store",
        "X-Processing-Mode": selected_mode,
    }

    return Response(content=output_data, media_type="image/png", headers=headers)