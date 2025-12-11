from fastapi import APIRouter
from controllers import knowledge_controller as ctrl

router = APIRouter(prefix="/api/knowledge")
router.post("/")(ctrl.create_knowledge)
router.get("/")(ctrl.list_knowledge)
router.get("/{item_id}")(ctrl.get_knowledge)
