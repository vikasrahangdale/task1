import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roleCheck.js";
import { ownerDashboard } from "../controllers/ownerController.js";

const router = Router();

router.use(auth, allowRoles("owner"));

router.get("/dashboard", ownerDashboard);

export default router;
