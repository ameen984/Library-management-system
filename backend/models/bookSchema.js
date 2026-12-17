import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: { type: String, required: true },

    // 🔥 normalized fields (IMPORTANT)
    normalizedTitle: { type: String, index: true },
    normalizedAuthor: { type: String, index: true },
    normalizedCategory: { type: String, index: true },

    totalCopies: { type: Number, required: true, min: 0 },
    availableCopies: { type: Number, required: true, min: 0 },
    description: { type: String, required: true },

    image: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Books", bookSchema);
