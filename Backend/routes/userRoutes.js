import { Router } from "express";
import { auth } from "../middleware/auth.js";
import { allowRoles } from "../middleware/roleCheck.js";
import { getStores, rateStore, rateValidators } from "../controllers/userController.js";

const router = Router();

router.use(auth, allowRoles("user", "admin", "owner"));

router.get("/stores", getStores);

router.post("/stores/:storeId/rate", allowRoles("user"), rateValidators, rateStore);

export default router;
