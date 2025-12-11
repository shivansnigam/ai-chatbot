# routes/session_route.py
from fastapi import APIRouter
from controllers import session_controller as ctrl

router = APIRouter(prefix="/api/session")

router.post("/create")(ctrl.create_session)
router.post("/close")(ctrl.close_session)
router.get("/list")(ctrl.list_sessions)   # NEW: GET /api/session/list
