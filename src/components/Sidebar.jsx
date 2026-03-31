import React from "react";
import { FaTimes, FaBox, FaBlog, FaImages, FaUsers, FaChartBar, FaCog, FaSignOutAlt } from "react-icons/fa";
import logo from "../assets/logo.png";

export default function Sidebar({ isOpen, closeSidebar, admin, onLogout, selectedPage, onSelectPage }) {
  const menu = [
    { key: 'dashboard', label: "Dashboard", icon: FaChartBar },
    { key: 'products', label: "Products", icon: FaBox },
    { key: 'blog', label: "Blog", icon: FaBlog },
    { key: 'gallery', label: "Gallery", icon: FaImages },
    { key: 'team', label: "Team", icon: FaUsers },
    { key: 'settings', label: "Settings", icon: FaCog },
  ];

  const handleMenuClick = () => {
    // Close sidebar on mobile after clicking a menu item
    if (window.innerWidth < 768) {
      closeSidebar();
    }
  };

  const handleLogout = () => {
    closeSidebar();
    onLogout();
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`bg-white text-gray-800 h-screen w-64 fixed top-0 left-0 pt-20 z-40 transform transition-transform duration-300 shadow-lg border-r border-gray-200
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 md:pt-0`}
      >
        {/* Close Button (Mobile) */}
        <button
          onClick={closeSidebar}
          className="absolute top-4 right-4 md:hidden text-gray-600 hover:text-gray-800 transition-colors"
          aria-label="Close sidebar"
        >
          <FaTimes size={24} />
        </button>

        {/* LOGO */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-center md:justify-start">
          <img
            src={logo}
            alt="PCM Logo"
            className="h-20 w-auto object-contain"
          />
        </div>

        {/* ADMIN INFO */}
        <div className="p-4 border-b border-gray-200 bg-blue-50">
          <p className="text-xs text-gray-600 uppercase tracking-wider">Logged in as</p>
          <p className="text-sm font-semibold text-gray-800 mt-1">{admin?.name || "Admin"}</p>
          <p className="text-xs text-gray-500">{admin?.email}</p>
        </div>

        {/* MENU */}
        <ul className="mt-6 md:mt-0 space-y-1 px-3 md:px-4">
          {menu.map((item, index) => {
            const Icon = item.icon;
            const active = selectedPage === item.key;

            return (
              <li key={index} onClick={() => { handleMenuClick(); onSelectPage(item.key); }}>
                <button className={`w-full flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors duration-200 ${active ? 'bg-blue-500 text-white' : 'text-gray-700 hover:bg-blue-100 hover:text-blue-600'}`}>
                  <Icon size={18} />
                  <span className="text-sm md:text-base">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* LOGOUT BUTTON */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
          >
            <FaSignOutAlt size={16} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}