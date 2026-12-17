import mongoose from "mongoose";

const issueSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Books",
      required: true,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },

    borrowerName: {
      type: String,
    },

    borrowerPhone: {
      type: String,
    },

    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },

    issuedAt: {
      type: Date,
      default: Date.now,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    returned: {
      type: Boolean,
      default: false,
    },

    returnedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Issue", issueSchema);
