import React from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  DollarSign, 
  Users, 
  CreditCard, 
  BarChart3, 
  Settings, 
  LogOut,
  X
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { currentColors } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: DollarSign, label: 'Expenses', path: '/expenses' },
    { icon: Users, label: 'Groups', path: '/groups' },
    { icon: CreditCard, label: 'Split Bills', path: '/split' },
    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { icon: Settings, label: 'Settings', path: '/settings' }
  ];

  const handleNavigation = (path) => {
    navigate(path);
    // Close sidebar on mobile after navigation
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  const handleLogout = () => {
    // Clear authentication tokens
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Redirect to login
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar - Always Visible on Desktop */}
      <div className="fixed top-0 left-0 z-50 w-72 h-screen bg-gradient-to-br from-gray-800 via-gray-900 to-black flex flex-col shadow-2xl transform lg:translate-x-0 transition-transform duration-300 ease-in-out"
           style={{
             transform: typeof window !== 'undefined' && window.innerWidth >= 1024 
               ? 'translateX(0)' 
               : isOpen ? 'translateX(0)' : 'translateX(-100%)'
           }}
      >
        {/* Header - Professional Branding */}
        <div className="p-8 border-b border-white/10 bg-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl flex items-center justify-center shadow-lg">
                  <span className="text-2xl font-bold text-white">H</span>
                </div>
                {/* Subtle glow behind logo */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl blur-lg opacity-30"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Hisaab</h1>
                <p className="text-gray-400 text-sm font-medium">Smart Expense Splitter</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-all duration-200"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Navigation - Elegant Menu Items */}
        <div className="flex-1 p-6">
          <nav className="space-y-3">
            {menuItems.map((item, index) => {
              const isActive = location.pathname === item.path || 
                             (location.pathname === '/' && item.path === '/dashboard');
              
              return (
                <motion.button
                  key={index}
                  onClick={() => handleNavigation(item.path)}
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center space-x-4 p-4 rounded-2xl transition-all duration-300 group relative overflow-hidden w-full text-left ${
                    isActive 
                      ? 'bg-white/15 text-white border border-white/20 shadow-lg' 
                      : 'text-gray-400 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  {/* Active item glow effect */}
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-2xl blur opacity-50"></div>
                  )}
                  
                  <div className="relative flex items-center space-x-4 w-full">
                    <div className={`p-2 rounded-xl transition-all duration-300 ${
                      isActive 
                        ? 'bg-blue-500 text-white shadow-lg' 
                        : 'bg-gray-700 group-hover:bg-blue-500 group-hover:text-white'
                    }`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="font-semibold text-lg">{item.label}</span>
                    
                    {isActive && (
                      <motion.div
                        layoutId="active-indicator"
                        className="ml-auto w-3 h-3 bg-blue-400 rounded-full shadow-lg"
                      />
                    )}
                  </div>
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* User Profile - Professional Section */}
        <div className="p-6 border-t border-white/10 bg-white/5">
          <div className="flex items-center space-x-4 mb-6 p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">YR</span>
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-gray-900 shadow-lg"></div>
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold text-lg">Yash Raj Singh</p>
              <p className="text-gray-400 text-sm">yash.2327@kiet.edu</p>
            </div>
          </div>
          
          <motion.button 
            onClick={handleLogout}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center space-x-3 p-4 rounded-2xl text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-300 w-full border border-transparent hover:border-red-400/30"
          >
            <div className="p-2 bg-gray-700 rounded-xl group-hover:bg-red-500/20 transition-all duration-300">
              <LogOut className="w-5 h-5" />
            </div>
            <span className="font-semibold">Sign Out</span>
          </motion.button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
