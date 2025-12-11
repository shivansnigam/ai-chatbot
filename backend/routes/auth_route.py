from fastapi import APIRouter
from controllers import auth_controller as ctrl

router = APIRouter(prefix="/api/auth")
router.post("/register")(ctrl.register)
router.post("/login")(ctrl.login)
