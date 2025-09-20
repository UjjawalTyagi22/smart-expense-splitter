// src/components/Layout/DashboardLayout.jsx
import React, { useState } from 'react';
import Sidebar from '@components/Dashboard/Sidebar';    // ✅ Updated to alias
import TopBar from '@components/Dashboard/TopBar';      // ✅ Updated to alias
import { useTheme } from '@context/ThemeContext';       // ✅ Updated to alias

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentColors } = useTheme();

  return (
    <div className={`min-h-screen ${currentColors.background}`}>
      {/* Sidebar - Fixed Position */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      {/* Main Content Area */}
      <div className="pl-0 lg:pl-72">
        {/* TopBar */}
        <TopBar setSidebarOpen={setSidebarOpen} />
        
        {/* Main Content */}
        <main>
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
