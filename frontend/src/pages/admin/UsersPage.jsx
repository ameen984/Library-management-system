import UserTable from "../../components/admin/UserTable";

const UsersPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          <p className="text-gray-500 mt-1">Manage system users and roles</p>
        </div>
      </div>

      <UserTable />
    </div>
  );
};

export default UsersPage;
