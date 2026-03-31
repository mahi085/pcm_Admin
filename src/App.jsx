import React, { useState, useEffect } from "react";
import AdminHeader from "./components/Header";
import Sidebar from "./components/Sidebar";
import AdminLogin from "./admin/Login";
import AdminPanel from "./components/AdminPanel";
import Dashboard from "./components/Dashboard";
import { authAPI } from "./utils/api";

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedPage, setSelectedPage] = useState('dashboard');

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem("admin_token");
        const adminUser = localStorage.getItem("admin_user");

        if (token && adminUser) {
          // Verify token with backend
          const response = await authAPI.verifyToken();
          if (response.data.success) {
            setIsLoggedIn(true);
            setAdmin(response.data.admin);
          } else {
            localStorage.removeItem("admin_token");
            localStorage.removeItem("admin_user");
          }
        }
      } catch (error) {
        console.log("Token verification failed:", error.message);
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_user");
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleLoginSuccess = (adminData) => {
    setAdmin(adminData);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    setIsLoggedIn(false);
    setAdmin(null);
    setSidebarOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login form if not logged in
  if (!isLoggedIn) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  // Show dashboard if logged in
  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* SIDEBAR */}
      <Sidebar 
        isOpen={sidebarOpen} 
        closeSidebar={() => setSidebarOpen(false)}
        admin={admin}
        onLogout={handleLogout}
        selectedPage={selectedPage}
        onSelectPage={(page) => setSelectedPage(page)}
      />

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col md:ml-64 pt-20">
        {/* HEADER */}
        <AdminHeader 
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          admin={admin}
          onLogout={handleLogout}
        />

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-auto p-6">
          {selectedPage === 'dashboard' && <Dashboard />}

          {selectedPage !== 'dashboard' && (
            <AdminPanel activePage={selectedPage} />
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
