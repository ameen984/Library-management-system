import { apislice } from "./apiSlice";

export const adminApi = apislice.injectEndpoints({
  endpoints: (builder) => ({
    // 📊 Admin dashboard stats
    getAdminStats: builder.query({
      query: () => "/admin/stats",
      providesTags: ["ADMIN_STATS"],
    }),

    // 👥 All users for User Management
    getAllUsers: builder.query({
      query: () => "/admin/users",
      providesTags: ["USERS"],
    }),

    // 🔄 Unified role + status update (OPTION 2)
    updateUserState: builder.mutation({
      query: ({ id, body }) => ({
        url: `/admin/users/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["USERS"],
    }),

    // 📈 Analytics
    getAnalytics: builder.query({
      query: () => "/admin/analytics",
      providesTags: ["ANALYTICS"],
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetAllUsersQuery,
  useUpdateUserStateMutation,
  useGetAnalyticsQuery,
} = adminApi;
