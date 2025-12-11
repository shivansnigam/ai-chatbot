from fastapi import APIRouter
from controllers import chat_controller as ctrl

router = APIRouter(prefix="/api/chat")
router.post("/respond")(ctrl.respond)
