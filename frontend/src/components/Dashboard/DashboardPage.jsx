// src/components/Dashboard/DashboardPage.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '@context/ThemeContext';
import MainContent from './MainContent';

const DashboardPage = () => {
  const { currentColors } = useTheme();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="p-6"
    >
      {/* No header here - TopBar handles it now */}
      <MainContent />
    </motion.div>
  );
};

export default DashboardPage;