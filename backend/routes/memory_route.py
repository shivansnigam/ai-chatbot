from fastapi import APIRouter
from controllers import memory_controller as ctrl

router = APIRouter(prefix="/api/memory")
router.post("/")(ctrl.append_memory)
router.get("/")(ctrl.fetch_memory)
router.delete("/")(ctrl.clear_memory)
