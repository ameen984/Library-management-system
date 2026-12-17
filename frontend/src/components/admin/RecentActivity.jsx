import { useEffect, useState } from "react";
import socket from "../../services/socket";

const RecentActivity = () => {
  const [activities, setActivities] = useState([]);

  const addActivity = (message) => {
    setActivities((prev) =>
      [
        {
          id: Date.now() + Math.random(),
          message,
          time: new Date().toLocaleTimeString(),
        },
        ...prev,
      ].slice(0, 5)
    );
  };

  useEffect(() => {
    // 📘 Book added
    socket.on("book:added", (data) => {
      if (data?.book?.title) {
        addActivity(`📘 Book "${data.book.title}" added`);
      }
    });

    // ❌ Book deleted
    socket.on("book:deleted", (data) => {
      if (data?.title) {
        addActivity(`❌ Book "${data.title}" removed`);
      } else {
        addActivity(`❌ Book removed`);
      }
    });

    // 🔄 Book issued / returned
    socket.on("book:availabilityChanged", (data) => {
      if (!data?.title || !data?.action) return;

      const message =
        data.action === "issued"
          ? `📕 Book "${data.title}" issued`
          : `📗 Book "${data.title}" returned`;

      addActivity(message);
    });

    // 👤 USER STATE CHANGES
    socket.on("user:stateChanged", (data) => {
      if (!data?.name || !data?.changes) return;

      // Handle role changes
      if (data.changes.role) {
        addActivity(
          `👤 ${data.name} role changed from ${data.changes.role.from} to ${data.changes.role.to}`
        );
      }

      // Handle status changes
      if (data.changes.status) {
        addActivity(
          data.changes.status.to
            ? `✅ ${data.name} activated`
            : `🚫 ${data.name} deactivated`
        );
      }
    });

    // Cleanup function
    return () => {
      socket.off("book:added");
      socket.off("book:deleted");
      socket.off("book:availabilityChanged");
      socket.off("user:stateChanged");
    };
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>

      {activities.length === 0 ? (
        <p className="text-sm text-gray-400">No recent activity</p>
      ) : (
        <ul className="space-y-3 text-sm text-gray-700">
          {activities.map((activity) => (
            <li key={activity.id}>
              {activity.message}
              <span className="block text-xs text-gray-400 mt-1">
                {activity.time}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RecentActivity;