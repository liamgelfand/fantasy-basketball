"""Optional shared-password login. Off unless APP_PASSWORD is set, so localhost use is unchanged.

Sessions are stateless: a signed `expiry.signature` cookie, keyed from the password, so changing
the password signs everyone out. The password and cookie value are never logged."""
from __future__ import annotations

import asyncio
import hashlib
import hmac
import os
import time
from collections import defaultdict, deque

from fastapi import APIRouter, Request, Response
from fastapi.responses import JSONResponse

from .schemas import AuthStatus, LoginRequest

COOKIE = "fbb_session"
SESSION_SECONDS = 90 * 24 * 3600
MAX_FAILURES = 5
FAILURE_WINDOW = 15 * 60
FAILURE_DELAY = 1.0
PUBLIC_API_PATHS = {"/api/login", "/api/logout", "/api/auth"}

router = APIRouter(tags=["auth"])


class Authenticator:
    def __init__(self, password: str, trust_proxy: bool = False, failure_delay: float = FAILURE_DELAY):
        self._password = password.encode()
        self._key = hashlib.sha256(b"fbb-session:" + self._password).digest()
        self.trust_proxy = trust_proxy
        self.failure_delay = failure_delay
        self._failures: dict[str, deque[float]] = defaultdict(deque)

    def check_password(self, candidate: str) -> bool:
        return hmac.compare_digest(hashlib.sha256(candidate.encode()).digest(),
                                   hashlib.sha256(self._password).digest())

    def _sign(self, expires: str) -> str:
        return hmac.new(self._key, expires.encode(), hashlib.sha256).hexdigest()

    def issue(self) -> str:
        expires = str(int(time.time()) + SESSION_SECONDS)
        return f"{expires}.{self._sign(expires)}"

    def valid(self, token: str | None) -> bool:
        expires, _, signature = (token or "").partition(".")
        if not expires.isdigit() or not hmac.compare_digest(signature, self._sign(expires)):
            return False
        return int(expires) > time.time()

    def authenticated(self, request: Request) -> bool:
        return self.valid(request.cookies.get(COOKIE))

    def client_ip(self, request: Request) -> str:
        if self.trust_proxy:  # behind our own reverse proxy: the last hop is the one it appended
            forwarded = request.headers.get("x-forwarded-for", "").split(",")[-1].strip()
            if forwarded:
                return forwarded
        return request.client.host if request.client else "unknown"

    def is_https(self, request: Request) -> bool:
        if self.trust_proxy and request.headers.get("x-forwarded-proto", "").split(",")[0].strip() == "https":
            return True
        return request.url.scheme == "https"

    def locked_out(self, ip: str) -> bool:
        recent = self._failures[ip]
        while recent and recent[0] < time.time() - FAILURE_WINDOW:
            recent.popleft()
        if not recent:
            self._failures.pop(ip, None)
        return len(recent) >= MAX_FAILURES

    def record_failure(self, ip: str) -> None:
        self._failures[ip].append(time.time())


def authenticator_from_env(password: str | None) -> Authenticator | None:
    if not password:
        return None
    return Authenticator(password, trust_proxy=os.getenv("FBB_TRUST_PROXY", "").strip().lower() in {"1", "true", "yes"})


async def require_login(request: Request, call_next):
    auth: Authenticator | None = request.app.state.auth
    path = request.url.path
    if auth and path.startswith("/api/") and path not in PUBLIC_API_PATHS and not auth.authenticated(request):
        return JSONResponse(status_code=401, content={"detail": "Login required"})
    return await call_next(request)


@router.get("/auth", response_model=AuthStatus)
def status(request: Request) -> AuthStatus:
    auth: Authenticator | None = request.app.state.auth
    return AuthStatus(required=auth is not None, authenticated=auth is None or auth.authenticated(request))


@router.post("/login", status_code=204)
async def login(body: LoginRequest, request: Request) -> Response:
    auth: Authenticator | None = request.app.state.auth
    if auth is None:
        return Response(status_code=204)
    ip = auth.client_ip(request)
    if auth.locked_out(ip):
        return JSONResponse(status_code=429, content={"detail": "Too many failed attempts. Try again later."},
                            headers={"Retry-After": str(FAILURE_WINDOW)})
    if not auth.check_password(body.password):
        auth.record_failure(ip)
        await asyncio.sleep(auth.failure_delay)
        return JSONResponse(status_code=401, content={"detail": "Wrong password"})
    response = Response(status_code=204)
    response.set_cookie(COOKIE, auth.issue(), max_age=SESSION_SECONDS, httponly=True, samesite="lax",
                        secure=auth.is_https(request), path="/")
    return response


@router.post("/logout", status_code=204)
def logout() -> Response:
    response = Response(status_code=204)
    response.delete_cookie(COOKIE, path="/", httponly=True, samesite="lax")
    return response
