from core.NeuralCore import *
from router.router import esp as router_esp
from router.router import route_command
from fastapi import FastAPI
from fastapi import Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.responses import RedirectResponse
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Literal
import asyncio
import httpx
import os
import logging
from pathlib import Path

url = os.getenv("render_url")

app = FastAPI()
STATIC_DIR = Path(__file__).parent / "mobile"
DEVICE_CATALOG = {
    "light": {"label": "Room light", "relay": 1, "icon": "LIGHT"},
    "wind": {"label": "Fan", "relay": 2, "icon": "FAN"},
    "ambient": {"label": "Ambient", "relay": 3, "icon": "AMBIENT"},
    "socket": {"label": "Power socket", "relay": 4, "icon": "POWER"},
}
device_states = {name: "OFF" for name in DEVICE_CATALOG}
LOG_PATH = Path("vortex_debug.log")
LOG_PATH.touch(exist_ok=True)

logger = logging.getLogger("vortex")
logger.setLevel(logging.INFO)

if not logger.handlers:
    formatter = logging.Formatter(
        "[%(asctime)s] %(levelname)s %(name)s: %(message)s"
    )

    file_handler = logging.FileHandler(LOG_PATH, encoding="utf-8")
    file_handler.setFormatter(formatter)

    stream_handler = logging.StreamHandler()
    stream_handler.setFormatter(formatter)

    logger.addHandler(file_handler)
    logger.addHandler(stream_handler)

@app.get("/ping")
@app.post("/ping")
def ping():
    logger.info("Health check received on /ping")
    return {"status": "alive"}

async def keep_awake():
    if not url:
        logger.warning("render_url is not set. Skipping keep-awake task.")
        return

    async with httpx.AsyncClient() as client:
        while True:
            try:
                await client.get(url)
                logger.info("Keep-alive ping sent.")
            except Exception:
                logger.exception("Keep-alive ping failed.")
            await asyncio.sleep(840)  # 15 minutes


@app.on_event("startup")
async def startup_event():
    logger.info("VORTEX API startup complete.")
    asyncio.create_task(keep_awake())

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Query(BaseModel):
    query: str


class DeviceCommand(BaseModel):
    state: Literal["ON", "OFF"]


@app.get("/", include_in_schema=False)
def portal_redirect():
    return RedirectResponse(url="/app/")


@app.get("/devices")
def list_devices():
    return {
        "devices": [
            {
                "id": name,
                "label": details["label"],
                "relay": details["relay"],
                "icon": details["icon"],
                "state": device_states[name],
            }
            for name, details in DEVICE_CATALOG.items()
        ]
    }


@app.post("/devices/{device_id}/state")
def set_device_state(device_id: str, command: DeviceCommand):
    device = DEVICE_CATALOG.get(device_id.lower())
    if device is None:
        return JSONResponse(status_code=404, content={"error": "Unknown device"})
    router_esp.RoomControl(device["relay"], command.state)
    device_states[device_id.lower()] = command.state
    logger.info("Portal changed %s to %s", device_id, command.state)
    return {"id": device_id.lower(), "state": command.state, "status": "sent"}


async def log_streamer():
    LOG_PATH.touch(exist_ok=True)

    with LOG_PATH.open("r", encoding="utf-8", errors="ignore") as f:
        # First send the existing log history, then continue tailing live.
        f.seek(0)
        for line in f:
            yield f"data: {line.rstrip()}\n\n"

        while True:
            line = f.readline()
            if not line:
                await asyncio.sleep(0.2)
                continue
            yield f"data: {line.rstrip()}\n\n"

@app.get("/stream_logs")
def stream_logs():
    logger.info("Client connected to /stream_logs")
    return StreamingResponse(
        log_streamer(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception on %s", request.url.path)
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error"},
    )

@app.post("/ask")
def ask(payload: Query):
    logger.info("Received /ask query: %s", payload.query)

    response = route_command(payload.query, payload.query.lower())
    RawOutput = response
    if RawOutput is None:
        logger.warning("route_command returned None for query=%s", payload.query)
        FinalOutput = ""
        return {"ATLAS": FinalOutput}

    if isinstance(RawOutput, str):
        logger.info("Returning string response from /ask")
        return {"ATLAS": RawOutput}
    try:
        items = list(RawOutput)
    except TypeError:
        FinalOutput = str(RawOutput)
    else:
        FinalOutput = " ".join(str(item) for item in items if item is not None)
    logger.info("Returning normalized response from /ask")
    return {"ATLAS": FinalOutput}


if STATIC_DIR.exists():
    app.mount("/app", StaticFiles(directory=STATIC_DIR, html=True), name="mobile-portal")
