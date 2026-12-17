import { useGetPendingReturnsQuery, useReturnBookMutation } from "../../services/librarianApi";
import { useToast } from "../ui/Toast";
import ConfirmModal from "../ui/ConfirmModal";
import { useState } from "react";

const PendingReturnsTable = () => {
  const { data, isLoading, isError } = useGetPendingReturnsQuery();
  const [returnBook, { isLoading: isReturning }] = useReturnBookMutation();
  const [confirmModal, setConfirmModal] = useState(null);
  const toast = useToast();

  const formatDueDate = (dueDate, isOverdue) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = Math.abs(due - now);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (isOverdue) {
      return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    }
    return `${diffDays} day${diffDays > 1 ? "s" : ""}`;
  };

  const handleReturn = (issue) => {
    setConfirmModal({
      title: "Confirm Return",
      message: `Mark "${issue.book?.title}" as returned from ${issue.user?.name}?`,
      variant: "info",
      onConfirm: async () => {
        try {
          const result = await returnBook(issue._id).unwrap();
          toast.success(result.message || "Book returned successfully");
        } catch (err) {
          toast.error(err?.data?.message || "Failed to return book");
        }
        setConfirmModal(null);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Pending Returns</h3>
        <div className="text-gray-400 text-center py-8">Loading...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h3 className="font-semibold text-gray-800 mb-4">Pending Returns</h3>
        <div className="text-red-500 text-center py-8">Failed to load data</div>
      </div>
    );
  }

  const issues = data?.result || [];

  return (
    <>
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800">Pending Returns</h3>
          {/* Pagination */}
          <div className="flex items-center gap-2">
            <button className="w-8 h-8 rounded-lg bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors">
              &lt;
            </button>
            <span className="text-sm text-gray-500">1</span>
            <button className="w-8 h-8 rounded-lg bg-gray-100 text-gray-400 hover:bg-gray-200 transition-colors">
              &gt;
            </button>
          </div>
        </div>

        {issues.length === 0 ? (
          <div className="text-gray-400 text-center py-8">No pending returns</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-500 text-sm border-b border-gray-100">
                  <th className="pb-3 font-medium">Title</th>
                  <th className="pb-3 font-medium">User</th>
                  <th className="pb-3 font-medium">Due Date</th>
                  <th className="pb-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {issues.map((issue) => (
                  <tr key={issue._id} className="hover:bg-gray-50/50">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        {/* Book cover */}
                        <div className="w-8 h-10 rounded bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                        <span className="font-medium text-gray-800 truncate max-w-[200px]">
                          {issue.book?.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600">
                          {issue.user?.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span className="text-gray-600">{issue.user?.name}</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`text-sm ${
                          issue.isOverdue ? "text-red-500 font-medium" : "text-gray-500"
                        }`}
                      >
                        {formatDueDate(issue.dueDate, issue.isOverdue)}
                        {issue.isOverdue && " overdue"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleReturn(issue)}
                        disabled={isReturning}
                        className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Return
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={!!confirmModal}
        onClose={() => setConfirmModal(null)}
        onConfirm={confirmModal?.onConfirm}
        title={confirmModal?.title}
        message={confirmModal?.message}
        variant={confirmModal?.variant || "info"}
        isLoading={isReturning}
      />
    </>
  );
};

export default PendingReturnsTable;
