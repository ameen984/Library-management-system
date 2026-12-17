import AdminStats from "../../components/admin/AdminStats";
import RecentActivity from "../../components/admin/RecentActivity";
import { useGetAdminStatsQuery } from "../../services/adminApi";

const AdminDashboard = () => {
    const { data, isLoading, isError } = useGetAdminStatsQuery();

  if (isLoading) return <p>Loading stats...</p>;
  if (isError) return <p>Failed to load stats</p>;
  console.log("Admin stats from API:", data);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-semibold text-gray-800">
          Admin Dashboard
        </h1>
        <p className="text-gray-500">
          System overview and management
        </p>
      </div>
   
      <AdminStats data={data} />
      <RecentActivity />
    </div>
  );
};

export default AdminDashboard;
