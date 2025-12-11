import time
import threading
from collections import defaultdict
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse


class RateLimiterMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_requests: int = 60, window_seconds: int = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.hits = defaultdict(list)
        self.lock = threading.Lock()

    async def dispatch(self, request: Request, call_next):
        if request.method == "OPTIONS":
            return await call_next(request)

        path = request.url.path or ""
        if path.startswith("/docs") or path.startswith("/openapi.json") or path.startswith("/redoc"):
            return await call_next(request)

        client = request.client
        xff = request.headers.get("x-forwarded-for")
        if xff:
            client_ip = xff.split(",")[0].strip()
        elif client and getattr(client, "host", None):
            client_ip = client.host
        else:
            client_ip = "unknown"

        key = client_ip
        now = time.time()
        with self.lock:
            window_start = now - self.window_seconds
            timestamps = [t for t in self.hits[key] if t > window_start]
            timestamps.append(now)
            self.hits[key] = timestamps
            if len(timestamps) > self.max_requests:
                return JSONResponse(
                    status_code=429,
                    content={
                        "success": False,
                        "message": "Too many requests, please try again later",
                        "code": "RATE_LIMIT_EXCEEDED",
                    },
                )
        response = await call_next(request)
        return response