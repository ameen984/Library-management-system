import { apislice } from "./apiSlice";

export const librarianApi = apislice.injectEndpoints({
  endpoints: (builder) => ({
    // 📊 Dashboard Stats
    getLibrarianStats: builder.query({
      query: () => "/librarian/stats",
      providesTags: ["LIBRARIAN_STATS"],
    }),

    // 📚 Today's Issued Books
    getIssuedToday: builder.query({
      query: () => "/librarian/issued-today",
      providesTags: ["ISSUED_TODAY"],
    }),

    // ⏰ Pending Returns
    getPendingReturns: builder.query({
      query: () => "/librarian/pending-returns",
      providesTags: ["PENDING_RETURNS"],
    }),

    // 🔔 Recent Activity
    getRecentActivity: builder.query({
      query: (limit = 10) => `/librarian/recent-activity?limit=${limit}`,
      providesTags: ["RECENT_ACTIVITY"],
    }),

    // 👥 Active Users (for book issuance)
    getActiveUsers: builder.query({
      query: () => "/librarian/users",
      providesTags: ["ACTIVE_USERS"],
    }),

    // 📖 Issue Book to User
    issueBook: builder.mutation({
      query: (body) => ({
        url: "/librarian/issue",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "LIBRARIAN_STATS",
        "ISSUED_TODAY",
        "RECENT_ACTIVITY",
        "BOOKS",
      ],
    }),

    // ✅ Return Book
    returnBook: builder.mutation({
      query: (issueId) => ({
        url: `/librarian/return/${issueId}`,
        method: "POST",
      }),
      invalidatesTags: [
        "LIBRARIAN_STATS",
        "PENDING_RETURNS",
        "RECENT_ACTIVITY",
        "BOOKS",
      ],
    }),
  }),
});

export const {
  useGetLibrarianStatsQuery,
  useGetIssuedTodayQuery,
  useGetPendingReturnsQuery,
  useGetRecentActivityQuery,
  useGetActiveUsersQuery,
  useIssueBookMutation,
  useReturnBookMutation,
} = librarianApi;
