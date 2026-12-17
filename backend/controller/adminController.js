import { emitSocketEvent } from "../sockets/socketEmitter.js";
import Book from "../models/bookSchema.js";
import Issue from "../models/issueSchema.js";


import userModel from "../models/userSchema.js";
import mongoose from "mongoose";

export const getAdminStats = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();

    const totalUsers = await userModel.countDocuments({
      role: { $ne: "admin" },
    });

    const librarians = await userModel.countDocuments({
      role: "librarian",
    });

    // 🔥 Issued copies (correct logic)
    const books = await Book.find(
      {},
      { totalCopies: 1, availableCopies: 1 }
    );

    const issuedBooks = books.reduce(
      (sum, book) => sum + (book.totalCopies - book.availableCopies),
      0
    );

    // 🔥 Pending returns (NOW POSSIBLE)
    const pendingReturns = await Issue.countDocuments({
      returned: false,
      dueDate: { $lt: new Date() },
    });

    res.status(200).json({
      totalBooks,
      totalUsers,
      librarians,
      issuedBooks,
      pendingReturns,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to load admin stats",
    });
  }
};




export const getLibrarians = async (req, res) => {
  try {
    const librarians = await userModel.find(
      { role: "librarian" },
      { name: 1, email: 1, role: 1, isActive: 1 }
    );

    res.status(200).json({
      success: true,
      result: librarians,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch librarians",
    });
  }
};





export const updateUserState = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, isActive } = req.body;

    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 🔒 Admin is immutable
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin role cannot be modified",
      });
    }

    // 🔒 Validate role input
    if (role && !["user", "librarian"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const prevRole = user.role;
    const prevStatus = user.isActive;

    /**
     * =========================
     * INVALID COMBINATIONS
     * =========================
     */
    if (role && typeof isActive === "boolean") {
      return res.status(400).json({
        success: false,
        message: "Role and status cannot be changed together",
      });
    }

    /**
     * =========================
     * STATUS CHANGE ONLY
     * =========================
     */
    if (typeof isActive === "boolean" && !role) {
      // No change needed
      if (isActive === prevStatus) {
        return res.status(200).json({
          success: true,
          result: {
            id: user._id,
            role: user.role,
            isActive: user.isActive,
          },
        });
      }

      // ✅ Allow status change for any non-admin user
      user.isActive = isActive;
      await user.save();

      // ✅ Emit event after save
      emitSocketEvent(req, "user:stateChanged", {
        userId: user._id,
        name: user.name,
        changes: {
          status: { from: prevStatus, to: user.isActive },
        },
      });

      return res.status(200).json({
        success: true,
        result: {
          id: user._id,
          role: user.role,
          isActive: user.isActive,
        },
        message: user.isActive ? "User activated" : "User deactivated",
      });
    }

    /**
     * =========================
     * ROLE CHANGE ONLY
     * =========================
     */
    if (role && role !== prevRole) {
      // 🚫 Cannot change role while user is active
      if (user.isActive) {
        return res.status(400).json({
          success: false,
          message: "Deactivate the user before changing their role",
        });
      }

      // ✅ Role change allowed for inactive users (no status change)
      user.role = role;
      await user.save();

      emitSocketEvent(req, "user:stateChanged", {
        userId: user._id,
        name: user.name,
        changes: {
          role: { from: prevRole, to: user.role },
        },
      });

      return res.status(200).json({
        success: true,
        result: {
          id: user._id,
          role: user.role,
          isActive: user.isActive,
        },
        message: `Role changed to ${role}`,
      });
    }

    return res.status(400).json({
      success: false,
      message: "No valid changes provided",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update user",
    });
  }
};


export const getAllUsers = async (req, res) => {
  try {
    const users = await userModel.find(
      {},
      {
        name: 1,
        email: 1,
        role: 1,
        isActive: 1,
        createdAt: 1,
      }
    ).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      result: users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    // 1️⃣ Books by Category
    const booksByCategory = await Book.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
    ]);

    // 2️⃣ Monthly Issue Trends (Last 6 Months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyIssues = await Issue.aggregate([
      {
        $match: {
          issuedAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            month: { $month: "$issuedAt" },
            year: { $year: "$issuedAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    // 3️⃣ User Role Distribution
    const userRoles = await userModel.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
    ]);

    // 4️⃣ Book Availability (By Category)
    const bookAvailability = await Book.aggregate([
      {
        $group: {
          _id: "$category",
          total: { $sum: "$totalCopies" },
          available: { $sum: "$availableCopies" },
        },
      },
      {
        $project: {
          category: "$_id",
          issued: { $subtract: ["$total", "$available"] },
          available: "$available",
          total: "$total",
          _id: 0,
        },
      },
    ]);

    // Format for frontend (e.g. "Jan 2025")
    const formattedMonthlyIssues = monthlyIssues.map((item) => {
      const date = new Date(item._id.year, item._id.month - 1); // Month is 0-indexed in Date
      return {
        month: date.toLocaleString("default", { month: "short", year: "numeric" }),
        issues: item.count,
      };
    });

    res.status(200).json({
      success: true,
      result: {
        booksByCategory,
        monthlyIssues: formattedMonthlyIssues,
        userRoles,
        bookAvailability, // Returns array of category stats
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load analytics",
      error: error.message,
    });
  }
};