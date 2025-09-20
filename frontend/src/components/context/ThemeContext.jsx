import React, { createContext, useContext, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const theme = {
    isDark,
    toggleTheme,
    colors: {
      // Light mode - your current login theme
      light: {
        background: 'bg-white',
        cardBg: 'bg-gray-50', 
        darkPanel: 'bg-gradient-to-br from-gray-800 via-gray-900 to-black',
        text: 'text-gray-900',
        textSecondary: 'text-gray-600',
        textLight: 'text-gray-400',
        border: 'border-gray-200',
        borderLight: 'border-gray-100',
        accent: 'bg-blue-600',
        accentHover: 'hover:bg-blue-700',
        hoverBg: 'hover:bg-gray-50'
      },
      // Dark mode colors
      dark: {
        background: 'bg-gray-900',
        cardBg: 'bg-gray-800',
        darkPanel: 'bg-gradient-to-br from-gray-700 via-gray-800 to-gray-900', 
        text: 'text-white',
        textSecondary: 'text-gray-300',
        textLight: 'text-gray-400',
        border: 'border-gray-700',
        borderLight: 'border-gray-600',
        accent: 'bg-blue-500',
        accentHover: 'hover:bg-blue-600',
        hoverBg: 'hover:bg-gray-700'
      }
    }
  };

  const currentColors = isDark ? theme.colors.dark : theme.colors.light;

  return (
    <ThemeContext.Provider value={{ ...theme, currentColors }}>
      <div className={currentColors.background}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};
