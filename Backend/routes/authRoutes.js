import { Router } from "express";
import {
  login,
  signup,
  signupValidators,
  loginValidators,
  updatePassword,
  updatePasswordValidators
} from "../controllers/authController.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.post("/signup", signupValidators, signup);

router.post("/login", loginValidators, login);

router.post("/password", auth, updatePasswordValidators, updatePassword);

export default router;
