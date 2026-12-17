import { useGetIssuedTodayQuery } from "../../services/librarianApi";

const TodaysIssuedCards = () => {
  const { data, isLoading } = useGetIssuedTodayQuery();

  const formatDueDate = (dueDate) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `Due ${diffDays} days`;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Today's Issued Books</h3>
        <div className="text-gray-400 text-center py-8">Loading...</div>
      </div>
    );
  }

  const issues = data?.result || [];

  // Color variants for book cards
  const colors = [
    "from-blue-400 to-blue-600",
    "from-emerald-400 to-emerald-600",
    "from-purple-400 to-purple-600",
    "from-amber-400 to-amber-600",
    "from-rose-400 to-rose-600",
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h3 className="font-semibold text-gray-800 mb-4">Today's Issued Books</h3>

      {issues.length === 0 ? (
        <div className="text-gray-400 text-center py-8">No books issued today</div>
      ) : (
        <div className="space-y-3">
          {issues.slice(0, 5).map((issue, idx) => (
            <div
              key={issue._id}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors"
            >
              {/* Book cover */}
              <div
                className={`w-10 h-12 rounded-lg bg-gradient-to-br ${colors[idx % colors.length]} flex items-center justify-center flex-shrink-0 shadow-sm`}
              >
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>

              {/* Book info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 truncate">{issue.bookId?.title}</p>
                <p className="text-sm text-gray-500">{issue.userId?.name || issue.borrowerName || "Unknown User"}</p>
              </div>

              {/* Due date */}
              <span className="text-sm text-gray-400 whitespace-nowrap">
                {formatDueDate(issue.dueDate)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {issues.length > 0 && (
        <div className="flex justify-center items-center gap-2 mt-4 pt-4 border-t border-gray-100">
          <button className="w-8 h-8 rounded-lg bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors">
            &lt;
          </button>
          <button className="w-8 h-8 rounded-lg bg-blue-600 text-white font-medium">1</button>
          <button className="w-8 h-8 rounded-lg bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors">
            &gt;
          </button>
        </div>
      )}
    </div>
  );
};

export default TodaysIssuedCards;
