import { io } from "socket.io-client";
import { apislice } from "./apiSlice";
import { store } from "../store";

const socket = io("http://localhost:3000", {
  withCredentials: true,
});

/* =========================
   CONNECTION DEBUG
========================= */
socket.on("connect", () => {
  console.log("🟢 Socket connected:", socket.id);
});

socket.on("connect_error", (err) => {
  console.error("❌ Socket connection error:", err.message);
});

/* =========================
   BOOK EVENTS (Add/Delete/Update)
========================= */
const handleBookChange = () => {
  store.dispatch(
    apislice.util.invalidateTags([
      { type: "BOOKS", id: "LIST" },
      "ADMIN_STATS",
      "LIBRARIAN_STATS",
    ])
  );
};

socket.on("book:added", handleBookChange);
socket.on("book:deleted", handleBookChange);
socket.on("book:updated", handleBookChange);

/* =========================
   AVAILABILITY CHANGES (Issue/Return)
========================= */
socket.on("book:availabilityChanged", (data) => {
  console.log("📡 Availability changed:", data);

  store.dispatch(
    apislice.util.invalidateTags([
      // Book lists
      { type: "BOOKS", id: "LIST" },
      { type: "BOOKS", id: data.bookId },
      
      // Admin
      "ADMIN_STATS",
      
      // Librarian
      "LIBRARIAN_STATS",
      "ISSUED_TODAY",
      "PENDING_RETURNS",
      "RECENT_ACTIVITY",
    ])
  );
});

/* =========================
   USER EVENTS
========================= */
socket.on("user:stateChanged", () => {
  store.dispatch(
    apislice.util.invalidateTags([
      "USERS",           // Admin user list
      "ADMIN_STATS",     // Admin stats (active users)
      "LIBRARIAN_STATS", // Librarian stats (active users)
      "ACTIVE_USERS",    // Dropdown list for issuing
    ])
  );
});

export default socket;
