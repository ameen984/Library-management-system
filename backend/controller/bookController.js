import bookModel from "../models/bookSchema.js";
import { emitSocketEvent } from "../sockets/socketEmitter.js";
import cloudinary from "../config/cloudinary.js";
import issueSchema from "../models/issueSchema.js";
import { SOCKET_EVENTS } from "../sockets/socketEvents.js";

const normalize = (value) => value.toLowerCase().replace(/\s+/g, "").trim();

export const addBook = async (req, res) => {
  try {
    const { title, author, category, totalCopies, description } = req.body;

    let image = "";

    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
        { folder: "books" },
      );
      image = uploadResult.secure_url;
    }

    const book = await bookModel.create({
      // 🔹 original fields (for display)
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),

      // 🔥 normalized fields (for search & filter)
      normalizedTitle: normalize(title),
      normalizedAuthor: normalize(author),
      normalizedCategory: normalize(category),

      totalCopies,
      availableCopies: totalCopies,
      description,
      image,
    });

    emitSocketEvent(req, SOCKET_EVENTS.BOOK_ADDED, { book });

    return res.status(201).json({
      success: true,
      result: book,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const allBooks = async (req, res) => {
  try {
    const book = await bookModel.find();

    return res.status(201).json({
      message: "all Book founded Successfully",
      success: true,
      result: book,
    });
  } catch (error) {
    return res.status(500).json({
      message: "all Book search Failed",
      success: false,
      result: error.message,
    });
  }
};
export const viewBooks = async (req, res) => {
  try {
    const { search = "", category = "", limit = 10 } = req.query;

    const query = {};

     if (search) {
      const normalizedSearch = normalize(search);

      query.$or = [
        { normalizedTitle: { $regex: normalizedSearch } },
        { normalizedAuthor: { $regex: normalizedSearch } },
      ];
    }

    // 🏷 CATEGORY (use normalizedCategory)
    if (category) {
      query.normalizedCategory = normalize(category);
    }

    const books = await bookModel
      .find(query)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      result: books,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, category, totalCopies, description } = req.body;

    const existingBook = await bookModel.findById(id);

    if (!existingBook) {
      return res.status(404).json({
        message: "book not found",
        success: false,
      });
    }
    let availableCopies = existingBook.availableCopies;

    if (totalCopies !== undefined) {
      const issuedCopies =
        existingBook.totalCopies - existingBook.availableCopies;

      if (totalCopies < issuedCopies) {
        return res.status(400).json({
          message: "total copies cannot be less than already issued copies",
          success: false,
        });
      }
      availableCopies = totalCopies - issuedCopies;
    }

    const updatedBook = await bookModel.findByIdAndUpdate(
      id,
      { title, author, category, totalCopies, availableCopies, description },
      { new: true },
    );

    emitSocketEvent(req, SOCKET_EVENTS.BOOK_UPDATED, {
      bookId: updatedBook._id,
      updatedBook,
    });

    return res.status(200).json({
      message: "Book updated Successfully",
      success: true,
      result: updatedBook,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Book updation Failed",
      success: false,
      result: error.message,
    });
  }
};
export const fetchBook = async (req, res) => {
  try {
    const { id } = req.params;

    const book = await bookModel.findById(id);

    return res.status(201).json({
      message: "Book founded Successfully",
      success: true,
      result: book,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Book search Failed",
      success: false,
      result: error.message,
    });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedBook = await bookModel.findByIdAndDelete(id);

    if (!deletedBook) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    emitSocketEvent(req, SOCKET_EVENTS.BOOK_DELETED, {
      bookId: id,
    });
    return res.status(200).json({
      success: true,
      message: "Book deleted successfully",
      data: deletedBook,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Book deletion failed",
      error: error.message,
    });
  }
};

export const issueBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { dueDate, userId } = req.body;

    // Validate userId is present (required by schema)
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required to issue a book",
      });
    }

    const book = await bookModel.findOneAndUpdate(
      { _id: id, availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 } },
      { new: true }
    );

    if (!book) {
      return res.status(400).json({
        success: false,
        message: "Book not available",
      });
    }

    // 🔥 Create issue record
    await issueSchema.create({
      bookId: id,
      userId,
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
      message: "Book issued successfully",
      data: book,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Book issue failed",
      error: error.message,
    });
  }
};

/* ======================
   RETURN BOOK (UPDATED)
====================== */
export const returnBook = async (req, res) => {
  try {
    const { id } = req.params;

    // Find earliest unreturned issue
    const issue = await issueSchema.findOne({
      bookId: id,
      returned: false,
    }).sort({ issuedAt: 1 });

    if (!issue) {
      return res.status(400).json({
        success: false,
        message: "No issued copy found",
      });
    }

    issue.returned = true;
    await issue.save();

    const book = await bookModel.findByIdAndUpdate(
      id,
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
      message: "Book returned successfully",
      data: book,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Book return failed",
      error: error.message,
    });
  }
};