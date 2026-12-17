import jwt from "jsonwebtoken";
import userModel from "../models/userSchema.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 🔥 Fetch full user from DB
    const user = await userModel.findById(decoded.id).select(
      "name email role"
    );

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user; // contains name, role, email
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
