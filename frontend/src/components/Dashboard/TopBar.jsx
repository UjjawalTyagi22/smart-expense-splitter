import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Bell, 
  Filter,
  Download,
  Calendar
} from 'lucide-react';

const TopBar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  // Add this function to debug
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    console.log('Search query:', e.target.value); // Debug log
  };

  return (
    <div className="bg-white border-b border-gray-200 relative">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Page Title */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back! Here's your expense overview.</p>
          </div>

          {/* Action Buttons - Adjusted Layout */}
          <div className="flex items-center space-x-5">
            {/* Search Bar - FIXED */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none" />
              {/* ☝️ Added pointer-events-none */}
              <input
                type="text"
                placeholder="Search expenses..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all w-80"
              />
            </div>

            {/* Filter Button */}
            <button className="p-3 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all">
              <Filter className="w-5 h-5" />
            </button>

            {/* Export Button */}
            <button className="p-3 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all">
              <Download className="w-5 h-5" />
            </button>

            {/* Calendar Button */}
            <button className="p-3 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all">
              <Calendar className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-3 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all relative"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  3
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Dropdown */}
      {showNotifications && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute right-6 top-20 bg-white rounded-xl shadow-2xl border border-gray-200 w-80 z-50"
        >
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
          </div>
          <div className="p-2">
            <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
              <p className="text-sm font-medium text-gray-900">New expense added</p>
              <p className="text-xs text-gray-500 mt-1">John added ₹500 to Weekend Trip</p>
            </div>
            <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
              <p className="text-sm font-medium text-gray-900">Payment reminder</p>
              <p className="text-xs text-gray-500 mt-1">You owe ₹1,200 to Sarah</p>
            </div>
            <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
              <p className="text-sm font-medium text-gray-900">Group invite</p>
              <p className="text-xs text-gray-500 mt-1">Mike invited you to Office Lunch</p>
            </div>
          </div>
          <div className="p-4 border-t border-gray-100">
            <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
              View all notifications
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default TopBar;
