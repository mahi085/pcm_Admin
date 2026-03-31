import React, { useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import logo from "../assets/logo.png";
import profile from "../assets/profile.png";

export default function AdminHeader({ toggleSidebar, admin, onLogout }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    setDropdownOpen(false);
    onLogout();
  };

  return (
    <header className="bg-white shadow-md px-4 md:px-6 py-4 flex items-center justify-between fixed top-0 left-0 right-0 z-50">

      {/* LEFT SIDE */}
      <div className="flex items-center gap-3 md:gap-4">

        {/* MENU BUTTON (Mobile) */}
        <button 
          onClick={toggleSidebar}
          className="md:hidden text-gray-700 hover:text-gray-900 transition-colors"
          aria-label="Toggle sidebar"
        >
          <FaBars size={20} />
        </button>

        {/* LOGO */}
        <img
          src={logo}
          alt="PCM Logo"
          className="h-14 md:h-16 w-auto object-contain"
        />
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center">

        {/* PROFILE DROPDOWN */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 md:gap-3 cursor-pointer hover:opacity-80 transition-opacity"
            aria-label="Open profile menu"
          >
            <img
              src={profile}
              alt="Admin"
              className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover border-2 border-gray-300"
            />
            <span className="hidden md:block text-gray-700 font-medium text-sm md:text-base">
              {admin?.name || "Admin"}
            </span>
          </button>

          {/* DROPDOWN MENU */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 md:mt-3 w-40 md:w-48 bg-white shadow-xl rounded-lg py-2 z-50 border border-gray-200">
              <div className="px-4 py-2 text-gray-600 text-sm border-b">
                {admin?.email}
              </div>
              <button className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm md:text-base transition-colors">
                Profile
              </button>
              <button className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm md:text-base transition-colors">
                Settings
              </button>
              <hr className="my-1" />
              <button 
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-red-500 hover:bg-red-50 text-sm md:text-base transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}