import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@context/ThemeContext';
import Layout from '@components/Layout/Layout';

// Import your existing AuthLayout (which contains Login and Register)
import AuthLayout from '@components/AuthLayout'; // or wherever your AuthLayout.jsx is located

// Import page components
import DashboardPage from '@components/Dashboard/DashboardPage';
import ExpensesPage from '@components/Expenses/ExpensesPage';
import GroupsPage from '@components/Groups/GroupsPage';

function App() {
  const isAuthenticated = () => {
    const token = localStorage.getItem('token');
    return token !== null;
  };

  return (
    <ThemeProvider>
      <Router>
        <Routes>
          {/* Auth Routes - Use your beautiful AuthLayout */}
          <Route 
            path="/login" 
            element={isAuthenticated() ? <Navigate to="/dashboard" replace /> : <AuthLayout />} 
          />
          <Route 
            path="/register" 
            element={isAuthenticated() ? <Navigate to="/dashboard" replace /> : <AuthLayout />} 
          />

          {/* Protected Routes - WITH Layout wrapper */}
          <Route 
            path="/" 
            element={isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} 
          />

          <Route path="/dashboard" element={
            isAuthenticated() ? (
              <Layout><DashboardPage /></Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } />

          <Route path="/expenses" element={
            isAuthenticated() ? (
              <Layout><ExpensesPage /></Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } />

          <Route path="/groups" element={
            isAuthenticated() ? (
              <Layout><GroupsPage /></Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          } />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;