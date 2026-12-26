"""FastAPI application factory. Serves the JSON API under /api and the built web client at /."""
from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from ..config import ROOT, load_app_password, load_config
from .auth import authenticator_from_env, require_login
from .auth import router as auth_router
from .routes import assistant, league, moves, players
from .services import ChatSessions, ChatStatus, ChatStore, LeagueService, UpstreamError, default_agent_factory

WEB_DIST = ROOT / "web" / "dist"
CHAT_DIR = ROOT / ".fbb" / "chats"
LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"]


def allowed_hosts_from_env() -> list[str]:
    """Hosts the server answers to. Local-only by default, which also blocks DNS-rebinding pages
    from driving the API (and your Claude credits) through the browser. `fbb serve --host` sets
    FBB_ALLOWED_HOSTS when you expose it on your network."""
    raw = os.getenv("FBB_ALLOWED_HOSTS", "")
    return [h.strip() for h in raw.split(",") if h.strip()] or LOCAL_HOSTS


def create_app(league_service: LeagueService | None = None, chats: ChatSessions | None = None,
               chat_enabled: bool | None = None, web_dist: Path | None = WEB_DIST,
               allowed_hosts: list[str] | None = None, warm: bool | None = None,
               app_password: str | None = None) -> FastAPI:
    """`warm` starts loading the default league snapshot in the background; by default only when
    the app builds its own LeagueService (i.e. a real server, not a test double). `app_password`
    (default: APP_PASSWORD) turns on the login gate for /api."""
    app = FastAPI(title="Fantasy HQ", version="1.1.0", docs_url="/api/docs", openapi_url="/api/openapi.json")
    if warm is None:
        warm = league_service is None
    app.state.league = league_service or LeagueService(load_config())
    app.state.chats = chats or ChatSessions(default_agent_factory, ChatStore(CHAT_DIR))
    if chat_enabled is None:
        from ..agent import subscription_ready

        app.state.chat = ChatStatus(check=subscription_ready)  # slow subprocess: don't block startup
    else:
        app.state.chat = ChatStatus(chat_enabled)
    if warm:
        app.state.league.warm()
    app.state.auth = authenticator_from_env(app_password or load_app_password())
    app.middleware("http")(require_login)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=allowed_hosts or allowed_hosts_from_env())

    @app.exception_handler(UpstreamError)
    def upstream_error(_request: Request, exc: UpstreamError) -> JSONResponse:
        return JSONResponse(status_code=503, content={"detail": str(exc)})

    app.include_router(auth_router, prefix="/api")
    for module in (league, players, moves, assistant):
        app.include_router(module.router, prefix="/api")

    if web_dist and (web_dist / "index.html").is_file():
        _mount_web_client(app, web_dist)
    return app


def _mount_web_client(app: FastAPI, dist: Path) -> None:
    app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")
    index = dist / "index.html"
    root = dist.resolve()

    @app.get("/{path:path}", include_in_schema=False)
    def spa(path: str):
        if path.startswith("api/"):
            return JSONResponse(status_code=404, content={"detail": "Not Found"})
        file = (dist / path).resolve()
        if path and file.is_file() and file.is_relative_to(root):
            return FileResponse(file)
        # Client-side routes (/roster, /chat, ...) all load the app shell; never cache it so a
        # rebuilt client is picked up on the next load (hashed assets are cached normally).
        return FileResponse(index, headers={"Cache-Control": "no-cache"})
