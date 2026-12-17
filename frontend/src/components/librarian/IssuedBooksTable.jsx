import { useGetIssuedTodayQuery } from "../../services/librarianApi";

const IssuedBooksTable = () => {
  const { data, isLoading, isError } = useGetIssuedTodayQuery();

  const formatDueDate = (dueDate) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} days`;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Today's Issued Books</h3>
        <div className="text-gray-400 text-center py-8">Loading...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Today's Issued Books</h3>
        <div className="text-red-500 text-center py-8">Failed to load data</div>
      </div>
    );
  }

  const issues = data?.result || [];

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h3 className="font-semibold text-gray-800 mb-4">Today's Issued Books</h3>

      {issues.length === 0 ? (
        <div className="text-gray-400 text-center py-8">No books issued today</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-500 text-sm border-b border-gray-100">
                <th className="pb-3 font-medium">Title</th>
                <th className="pb-3 font-medium">User</th>
                <th className="pb-3 font-medium">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {issues.map((issue) => (
                <tr key={issue._id} className="hover:bg-gray-50/50">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      {/* Book cover */}
                      <div className="w-8 h-10 rounded bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <span className="font-medium text-gray-800">{issue.bookId?.title}</span>
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
                        {(issue.userId?.name || issue.borrowerName || "?").charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-600 text-sm">
                          {issue.userId?.name || issue.borrowerName || "Unknown User"}
                        </span>
                        {(issue.borrowerPhone || issue.userId?.email) && (
                          <span className="text-xs text-gray-400">
                            {issue.borrowerPhone || issue.userId?.email}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-gray-500">{formatDueDate(issue.dueDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination placeholder */}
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

export default IssuedBooksTable;
