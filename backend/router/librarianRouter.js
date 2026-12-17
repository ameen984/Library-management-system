import express from "express";
import {
  getLibrarianStats,
  getIssuedToday,
  getPendingReturns,
  getRecentActivity,
  issueBookToUser,
  returnBookByIssue,
  getActiveUsers,
} from "../controller/librarianController.js";

const librarianRouter = express.Router();

// Dashboard stats
librarianRouter.get("/stats", getLibrarianStats);

// Today's issued books
librarianRouter.get("/issued-today", getIssuedToday);

// Pending returns
librarianRouter.get("/pending-returns", getPendingReturns);

// Recent activity
librarianRouter.get("/recent-activity", getRecentActivity);

// Active users (for issuing books)
librarianRouter.get("/users", getActiveUsers);

// Issue a book
librarianRouter.post("/issue", issueBookToUser);

// Return a book
librarianRouter.post("/return/:issueId", returnBookByIssue);

export default librarianRouter;
