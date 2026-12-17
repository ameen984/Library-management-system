import express from "express";
import {
  createUser,
  login,
  logout,
  getMe,
} from "../controller/authController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const authRouter = express.Router();

/* =========================
   CREATE USER (ADMIN ONLY LATER)
========================= */
authRouter.post("/create", createUser);

/* =========================
   LOGIN
========================= */
authRouter.post("/login", login);

authRouter.get("/me", authMiddleware, getMe);


authRouter.post("/logout", authMiddleware, logout);

export default authRouter;
