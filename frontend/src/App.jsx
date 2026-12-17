import React from "react";
import PublicLayout from "./layouts/PublicLayout";
import { Route } from "react-router-dom";
import { Routes } from "react-router-dom";
import PublicCatalog from "./pages/PublicCatalog";
import LibrarianLayout from "./layouts/LibrarianLayout";
import LibrarianDashboard from "./pages/librarian/LibrarianDashboard";
import AdminLayout from "./layouts/AdminLayout";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/AdminDashboard";
import IssuedBooksPage from "./pages/librarian/IssuedBooksPage";
import PendingReturnsPage from "./pages/librarian/PendingReturnsPage";
import SettingsPage from "./pages/librarian/SettingsPage";

import UsersPage from "./pages/admin/UsersPage";
import AdminSettingsPage from "./pages/admin/SettingsPage";
import AnalyticsPage from "./pages/admin/AnalyticsPage";

const App = () => {
  return (
    <Routes>
        <Route path="/login" element={<Login />} />
      {/* PUBLIC ROUTES */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<PublicCatalog />} />
      </Route>

      {/* LIBRARIAN ROUTES */}
      <Route element={<LibrarianLayout />}>
        <Route path="/librarian/dashboard" element={<LibrarianDashboard />} />
        <Route path="/librarian/issued-books" element={<IssuedBooksPage />} />
        <Route path="/librarian/pending-returns" element={<PendingReturnsPage />} />
        <Route path="/librarian/settings" element={<SettingsPage />} />
      </Route>

      <Route element={<AdminLayout />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<UsersPage />} />
        <Route path="/admin/analytics" element={<AnalyticsPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
      </Route>
    </Routes>
  );
};

export default App;
