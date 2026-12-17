import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import LibrarianSidebar from "../components/librarian/LibrarianSidebar";

const LibrarianLayout = () => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <LibrarianSidebar />
      <main className="flex-1 px-8 py-6 overflow-y-auto h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default LibrarianLayout;
