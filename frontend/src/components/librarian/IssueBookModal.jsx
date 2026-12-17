import { useState, useEffect } from "react";
import { useIssueBookMutation } from "../../services/librarianApi";
import { useGetBooksQuery } from "../../services/bookApi";
import { useToast } from "../ui/Toast";

const IssueBookModal = ({ isOpen, onClose }) => {
  const [borrowerName, setBorrowerName] = useState("");
  const [borrowerPhone, setBorrowerPhone] = useState("");
  const [selectedBook, setSelectedBook] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const { data: booksData } = useGetBooksQuery({ search: searchTerm });
  const [issueBook, { isLoading }] = useIssueBookMutation();
  const toast = useToast();

  const books = booksData?.result || [];

  // Reset form when opening
  useEffect(() => {
    if (isOpen) {
      setBorrowerName("");
      setBorrowerPhone("");
      setSelectedBook("");
      setDueDate("");
      setSearchTerm("");
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!borrowerName || !borrowerPhone || !selectedBook || !dueDate) {
      toast.warning("Please fill in all fields");
      return;
    }

    try {
      await issueBook({
        borrowerName,
        borrowerPhone,
        bookId: selectedBook,
        dueDate,
      }).unwrap();
      
      toast.success("Book issued successfully");
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || "Failed to issue book");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-modal-in">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Issue Book</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Borrower Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Borrower Name</label>
              <input
                type="text"
                placeholder="Enter borrower name"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                required
              />
            </div>

            {/* Borrower Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={borrowerPhone}
                onChange={(e) => setBorrowerPhone(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                required
              />
            </div>

            {/* Book Search & Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Book</label>
              
              {/* Search input to filter books */}
              <input
                type="text"
                placeholder="Type to search books..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-1.5 mb-2 text-sm rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
              />

              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-white"
                required
              >
                <option value="">Select a book...</option>
                {books.map((book) => (
                  <option 
                    key={book._id} 
                    value={book._id} 
                    disabled={book.availableCopies === 0}
                  >
                    {book.title} {book.availableCopies === 0 ? "(Out of Stock)" : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="w-full h-11 px-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                required
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? "Issuing..." : "Issue Book"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default IssueBookModal;
