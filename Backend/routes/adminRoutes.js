import { Router } from "express";
import { allowRoles } from "../middleware/roleCheck.js";
import { auth } from "../middleware/auth.js";
import {
  addStore,
  addStoreValidators,
  addUser,
  addUserValidators,
  getDashboardStats,
  listAllStores,
  listAllUsers
} from "../controllers/adminController.js";

const router = Router();

router.use(auth, allowRoles("admin"));

router.get("/stats", getDashboardStats);

router.post("/users", addUserValidators, addUser);

router.post("/stores", addStoreValidators, addStore);

router.get("/stores", listAllStores);

router.get("/users", listAllUsers);

export default router;
