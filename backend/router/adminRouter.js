import express from "express";
import {
  getAdminStats,
  getLibrarians,
  updateUserState,
  getAllUsers,
  getAnalytics,
} from "../controller/adminController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { roleMiddleware } from "../middlewares/roleMiddleware.js";
const adminRouter = express.Router();

// 📊 Admin stats
adminRouter.get(
  "/stats",
  authMiddleware,
  roleMiddleware("admin"),
  getAdminStats
);

// 👥 GET ALL USERS  ✅ THIS WAS MISSING
adminRouter.get(
  "/users",
  authMiddleware,
  roleMiddleware("admin"),
  getAllUsers
);

// 📈 ANALYTICS
adminRouter.get(
  "/analytics",
  authMiddleware,
  roleMiddleware("admin"),
  getAnalytics
);

// 🔄 UPDATE USER STATE (role + active)
adminRouter.patch(
  "/users/:id",
  authMiddleware,
  roleMiddleware("admin"),
  updateUserState
);

// 👨‍🏫 (optional legacy — can remove later)
adminRouter.get(
  "/librarians",
  authMiddleware,
  roleMiddleware("admin"),
  getLibrarians
);

export default adminRouter;
