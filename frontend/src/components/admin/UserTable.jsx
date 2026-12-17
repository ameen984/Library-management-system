import { useState } from "react";
import {
  useGetAllUsersQuery,
  useUpdateUserStateMutation,
} from "../../services/adminApi";
import { useToast } from "../ui/Toast";
import ConfirmModal from "../ui/ConfirmModal";
import Dropdown from "../ui/Dropdown";
import Toggle from "../ui/Toggle";

const UserTable = () => {
  const { data, isLoading, isError } = useGetAllUsersQuery();
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserStateMutation();
  const [confirmModal, setConfirmModal] = useState(null);
  const toast = useToast();

  const roleOptions = [
    { value: "user", label: "User" },
    { value: "librarian", label: "Librarian" },
  ];

  const handleUpdate = async (payload) => {
    try {
      const result = await updateUser(payload).unwrap();
      if (result.message) {
        toast.success(result.message);
      }
    } catch (err) {
      toast.error(err?.data?.message || "Action not allowed");
    }
  };

  const handleRoleChange = (user, newRole) => {
    if (newRole === user.role) return;

    // Cannot change role while user is active
    if (user.isActive) {
      toast.warning("Deactivate the user before changing their role");
      return;
    }

    // Role change allowed for inactive users
    handleUpdate({ id: user._id, body: { role: newRole } });
  };

  const handleStatusToggle = (user, newStatus) => {
    setConfirmModal({
      title: newStatus ? "Activate User" : "Deactivate User",
      message: newStatus
        ? `Are you sure you want to activate ${user.name}? They will be able to access the system.`
        : `Are you sure you want to deactivate ${user.name}? They will lose access to the system.`,
      variant: newStatus ? "info" : "danger",
      onConfirm: () => {
        handleUpdate({ id: user._id, body: { isActive: newStatus } });
        setConfirmModal(null);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-3 text-gray-500">
            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Loading users...
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-center py-8">
          <p className="text-red-500">⚠️ Failed to load users</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="font-semibold text-lg text-gray-800">
            User Management
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Manage user roles and account status
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="py-3 px-6 font-semibold text-gray-600 uppercase text-xs tracking-wide">
                  Name
                </th>
                <th className="py-3 px-6 font-semibold text-gray-600 uppercase text-xs tracking-wide">
                  Email
                </th>
                <th className="py-3 px-6 font-semibold text-gray-600 uppercase text-xs tracking-wide">
                  Role
                </th>
                <th className="py-3 px-6 font-semibold text-gray-600 uppercase text-xs tracking-wide">
                  Status
                </th>
                <th className="py-3 px-6 font-semibold text-gray-600 uppercase text-xs tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {data.result.map((user) => {
                const isAdmin = user.role === "admin";
                const canChangeRole = !isAdmin && !user.isActive;
                const canChangeStatus = !isAdmin;

                return (
                  <tr
                    key={user._id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-sm">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-800">
                          {user.name}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-6 text-gray-600">{user.email}</td>

                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                          user.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : user.role === "librarian"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          user.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            user.isActive ? "bg-green-500" : "bg-red-500"
                          }`}
                        ></span>
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        {/* ROLE CONTROL */}
                        {!isAdmin && (
                          <Dropdown
                            value={user.role}
                            options={roleOptions}
                            disabled={!canChangeRole || isUpdating}
                            onChange={(newRole) => handleRoleChange(user, newRole)}
                          />
                        )}

                        {/* STATUS CONTROL */}
                        {!isAdmin && (
                          <div
                            className="flex items-center gap-2"
                            title={user.isActive ? "Deactivate to change role" : ""}
                          >
                            <Toggle
                              checked={user.isActive}
                              disabled={isUpdating}
                              onChange={(newStatus) => handleStatusToggle(user, newStatus)}
                              size="sm"
                            />
                            <span className={`text-xs ${user.isActive ? "text-emerald-600" : "text-gray-400"}`}>
                              {user.isActive ? "On" : "Off"}
                            </span>
                          </div>
                        )}

                        {/* Admin badge (no controls) */}
                        {isAdmin && (
                          <span className="text-xs text-gray-400 italic">
                            No actions available
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty state */}
        {data.result.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-sm">No users found</p>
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
        isLoading={isUpdating}
      />
    </>
  );
};

export default UserTable;