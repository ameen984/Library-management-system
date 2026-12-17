import { useState } from "react";
import QuickActions from "../../components/librarian/QuickActions";
import TodaysIssuedCards from "../../components/librarian/TodaysIssuedCards";
import LibrarianStats from "../../components/librarian/LibrarianStats";
import RecentActivity from "../../components/librarian/RecentActivity";
import IssueBookModal from "../../components/librarian/IssueBookModal";
import AddBookModal from "../../components/librarian/AddBookModal";

const LibrarianDashboard = () => {
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);

  const handleIssueBook = () => {
    setIsIssueModalOpen(true);
  };

  const handleAddBook = () => {
    setIsAddBookModalOpen(true);
  };

  const handleSearchBooks = () => {
    // TODO: Navigate to search or open search modal
    console.log("Search books clicked");
  };



  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Librarian Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, Librarian</p>
      </div>

      {/* Stats */}
      <LibrarianStats />

      {/* Main Grid: 3 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Quick Actions + Recent Activity */}
        <div className="space-y-6 lg:col-span-2">
          <QuickActions 
            onIssueBook={handleIssueBook}
            onAddBook={handleAddBook} 
            onSearchBooks={handleSearchBooks} 
          />
          <RecentActivity />
        </div>

        {/* Right Column: Today's Issued Cards (Sidebar-like) */}
        <div>
          <TodaysIssuedCards />
        </div>
      </div>

      {/* Modals */}
      <IssueBookModal 
        isOpen={isIssueModalOpen} 
        onClose={() => setIsIssueModalOpen(false)} 
      />
      <AddBookModal
        isOpen={isAddBookModalOpen}
        onClose={() => setIsAddBookModalOpen(false)}
      />
    </div>
  );
};

export default LibrarianDashboard;
