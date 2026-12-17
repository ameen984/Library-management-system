import Book from "../models/bookSchema.js";
import Issue from "../models/issueSchema.js";
import userModel from "../models/userSchema.js";
import { emitSocketEvent } from "../sockets/socketEmitter.js";
import { SOCKET_EVENTS } from "../sockets/socketEvents.js";

/**
 * GET /api/librarian/stats
 * Dashboard statistics for librarian
 */
export const getLibrarianStats = async (req, res) => {
  try {
    // Total books in library
    const totalBooks = await Book.countDocuments();

    // Available books (sum of availableCopies)
    const availableResult = await Book.aggregate([
      { $group: { _id: null, total: { $sum: "$availableCopies" } } },
    ]);
    const availableBooks = availableResult[0]?.total || 0;

    // Books issued today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const booksIssuedToday = await Issue.countDocuments({
      issuedAt: { $gte: todayStart },
    });

    // Total active users
    const totalUsers = await userModel.countDocuments({
      role: "user",
      isActive: true,
    });

    res.status(200).json({
      success: true,
      result: {
        totalBooks,
        availableBooks,
        booksIssuedToday,
        totalUsers,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load librarian stats",
    });
  }
};

/**
 * GET /api/librarian/issued-today
 * Get all books issued today
 */
export const getIssuedToday = async (req, res) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const issues = await Issue.find({
      issuedAt: { $gte: todayStart },
    })
      .populate("bookId", "title author image")
      .populate("userId", "name email")
      .sort({ issuedAt: -1 });

    res.status(200).json({
      success: true,
      result: issues,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load today's issued books",
    });
  }
};

/**
 * GET /api/librarian/pending-returns
 * Get all unreturned books (optionally filter by overdue)
 */
export const getPendingReturns = async (req, res) => {
  try {
    const issues = await Issue.find({
      returned: false,
    })
      .populate("bookId", "title author image")
      .populate("userId", "name email")
      .sort({ dueDate: 1 });

    // Add overdue flag
    const now = new Date();
    const result = issues.map((issue) => ({
      _id: issue._id,
      book: issue.bookId,
      user: issue.userId || { name: issue.borrowerName, email: issue.borrowerPhone },
      borrowerPhone: issue.borrowerPhone, // Explicitly pass it just in case
      issuedAt: issue.issuedAt,
      dueDate: issue.dueDate,
      isOverdue: new Date(issue.dueDate) < now,
    }));

    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load pending returns",
    });
  }
};

/**
 * GET /api/librarian/recent-activity
 * Get recent library activity (issues and returns)
 */
export const getRecentActivity = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Get recent issues
    const recentIssues = await Issue.find()
      .populate("bookId", "title")
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .limit(limit * 2);

    // Map to activity format
    const activities = recentIssues.map((issue) => {
      if (issue.returned) {
        return {
          _id: `return-${issue._id}`,
          type: "return",
          user: issue.userId?.name || issue.borrowerName || "Unknown",
          book: issue.bookId?.title || "Unknown",
          timestamp: issue.returnedAt || issue.updatedAt,
          message: `${issue.userId?.name || issue.borrowerName || "Unknown"} returned "${issue.bookId?.title}"`,
        };
      }
      return {
        _id: `issue-${issue._id}`,
        type: "issue",
        user: issue.userId?.name || issue.borrowerName || "Unknown",
        book: issue.bookId?.title || "Unknown",
        timestamp: issue.issuedAt,
        message: `${issue.userId?.name || issue.borrowerName || "Unknown"} borrowed "${issue.bookId?.title}"`,
      };
    });

    // Sort by timestamp and limit
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.status(200).json({
      success: true,
      result: activities.slice(0, limit),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load recent activity",
    });
  }
};

/**
 * POST /api/librarian/issue
 * Issue a book to a user
 */
export const issueBookToUser = async (req, res) => {
  try {
    const { bookId, userId, dueDate, borrowerName, borrowerPhone } = req.body;
    const issuedBy = req.user?._id;

    // Check book availability
    const book = await Book.findOneAndUpdate(
      { _id: bookId, availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 } },
      { new: true }
    );

    if (!book) {
      return res.status(400).json({
        success: false,
        message: "Book not available",
      });
    }

    // Validate user or borrower details
    if (!userId && (!borrowerName || !borrowerPhone)) {
      // Rollback
      await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: 1 } });
      return res.status(400).json({
        success: false,
        message: "Please provide both Borrower Name and Phone Number",
      });
    }

    // Get user info if userId provided
    let user;
    if (userId) {
      user = await userModel.findById(userId);
      if (!user) {
        // Rollback
        await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: 1 } });
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
    }

    // Create issue record
    const issue = await Issue.create({
      bookId,
      userId,
      borrowerName: borrowerName || user?.name,
      borrowerPhone: borrowerPhone || "Registered User",
      issuedBy,
      dueDate,
    });

    emitSocketEvent(req, SOCKET_EVENTS.BOOK_AVAILABILITY_CHANGED, {
      action: "issued",
      bookId: book._id,
      title: book.title,
      availableCopies: book.availableCopies,
    });

    res.status(200).json({
      success: true,
      message: `"${book.title}" issued to ${borrowerName || user?.name}`,
      result: issue,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to issue book",
      error: error.message,
    });
  }
};

/**
 * POST /api/librarian/return/:issueId
 * Return a book
 */
export const returnBookByIssue = async (req, res) => {
  try {
    const { issueId } = req.params;

    const issue = await Issue.findById(issueId).populate("bookId", "title");

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: "Issue record not found",
      });
    }

    if (issue.returned) {
      return res.status(400).json({
        success: false,
        message: "Book already returned",
      });
    }

    // Mark as returned
    issue.returned = true;
    issue.returnedAt = new Date();
    await issue.save();

    // Increment available copies
    const book = await Book.findByIdAndUpdate(
      issue.bookId._id,
      { $inc: { availableCopies: 1 } },
      { new: true }
    );

    emitSocketEvent(req, SOCKET_EVENTS.BOOK_AVAILABILITY_CHANGED, {
      action: "returned",
      bookId: book._id,
      title: book.title,
      availableCopies: book.availableCopies,
    });

    res.status(200).json({
      success: true,
      message: `"${issue.bookId.title}" returned successfully`,
      result: issue,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to return book",
      error: error.message,
    });
  }
};

/**
 * GET /api/librarian/users
 * Get all active users (for issuing books)
 */
export const getActiveUsers = async (req, res) => {
  try {
    const users = await userModel.find(
      { role: "user", isActive: true },
      { name: 1, email: 1 }
    ).sort({ name: 1 });

    res.status(200).json({
      success: true,
      result: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load users",
    });
  }
};
