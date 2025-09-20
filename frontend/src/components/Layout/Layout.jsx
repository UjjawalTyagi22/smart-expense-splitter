// src/components/Layout/Layout.jsx
import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '@components/Dashboard/Sidebar';
import TopBar from '@components/Dashboard/TopBar';
import { useTheme } from '@context/ThemeContext';

const Layout = ({ children }) => {
  const { currentColors } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // ✅ Show TopBar only on Dashboard routes
  const showTopBar = location.pathname === '/dashboard' || location.pathname === '/';

  return (
    <div className={`min-h-screen ${currentColors.background}`}>
      {/* Sidebar - Always visible */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      {/* Main Content Area */}
      <div className="pl-0 lg:pl-72">
        {/* ✅ Conditional TopBar - Only on Dashboard */}
        {showTopBar && <TopBar setSidebarOpen={setSidebarOpen} />}
        
        {/* ✅ Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
