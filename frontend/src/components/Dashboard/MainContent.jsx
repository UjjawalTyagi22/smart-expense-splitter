// src/components/Dashboard/MainContent.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Users,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Plus
} from 'lucide-react';
import { useTheme } from '@context/ThemeContext';
import CreateGroupModal from '@components/Groups/CreateGroupModal';
import ExpenseForm from '@components/ExpenseForm';
import api from '@services/api';

const MainContent = () => {
  const { currentColors } = useTheme();
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
  const [groups, setGroups] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchGroups();
    fetchExpenses();
  }, []);

  const fetchGroups = async () => {
    try {
      const response = await api.get('/groups');
      if (response.data.success) {
        setGroups(response.data.groups || []);
      }
    } catch (error) {
      console.error('Error fetching groups:', error);
      setGroups([]);
    }
  };

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/expenses');
      if (response.data.success) {
        setExpenses(response.data.expenses || []);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = (newGroup) => {
    setGroups(prev => [...prev, newGroup]);
  };

  const openExpenseForm = () => setIsExpenseFormOpen(true);
  const closeExpenseForm = () => setIsExpenseFormOpen(false);

  const handleExpenseSubmitted = (newExpense) => {
    console.log('📝 New expense received:', newExpense);
    
    if (newExpense) {
      setExpenses(prevExpenses => {
        const updatedExpenses = [newExpense, ...prevExpenses];
        console.log('✅ Expenses updated! New count:', updatedExpenses.length);
        return updatedExpenses;
      });
    } else {
      console.error('❌ No expense data received');
      fetchExpenses();
    }
    
    setIsExpenseFormOpen(false);
  };

  // Calculate stats
  const totalExpenses = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);
  const activeGroupsCount = groups.length;

  const stats = [
    {
      title: 'Total Expenses',
      value: `₹${totalExpenses.toLocaleString()}`,
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign,
      color: 'from-blue-400 to-blue-600'
    },
    {
      title: 'Money Owed',
      value: '₹3,240',
      change: '-5.2%',
      trend: 'down',
      icon: TrendingDown,
      color: 'from-red-400 to-red-600'
    },
    {
      title: 'Money Lent',
      value: '₹5,680',
      change: '+8.1%',
      trend: 'up',
      icon: TrendingUp,
      color: 'from-green-400 to-green-600'
    },
    {
      title: 'Active Groups',
      value: activeGroupsCount.toString(),
      change: activeGroupsCount > 0 ? `+${activeGroupsCount}` : '0',
      trend: 'up',
      icon: Users,
      color: 'from-purple-400 to-purple-600'
    }
  ];

  // ✅ FIXED: Properly sanitize expenses to ensure all values are strings/primitives
  const recentExpenses = expenses.slice(0, 4).map((expense, index) => {
    // Convert everything to strings to avoid React child errors
    return {
      id: String(expense.id || expense._id || `expense-${index}`),
      name: String(expense.title || expense.name || 'Unnamed Expense'),
      amount: String(`₹${expense.amount || 0}`),
      group: String(expense.group_name || expense.group || 'Personal'),
      date: expense.created_at || expense.date 
        ? new Date(expense.created_at || expense.date).toLocaleDateString()
        : new Date().toLocaleDateString()
    };
  });

  console.log('🔄 MainContent render - Expenses count:', expenses.length);

  return (
    <>
      {/* ✅ NO page header here - DashboardPage handles that */}
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`${currentColors.cardBg} rounded-3xl p-6 border ${currentColors.border} relative overflow-hidden group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
          >
            <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-4 rounded-2xl bg-gradient-to-r ${stat.color} text-white shadow-lg`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className={`flex items-center space-x-1 text-sm font-semibold ${
                  stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                }`}>
                  {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  <span>{stat.change}</span>
                </div>
              </div>
              <h3 className={`${currentColors.textSecondary} text-sm mb-2 font-medium`}>{stat.title}</h3>
              <p className={`${currentColors.text} text-3xl font-bold`}>{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Recent Expenses section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className={`xl:col-span-2 ${currentColors.cardBg} rounded-3xl p-8 border ${currentColors.border} shadow-lg hover:shadow-xl transition-all duration-300`}
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className={`${currentColors.text} text-2xl font-bold`}>Recent Expenses</h2>
            <button className={`text-blue-600 hover:text-blue-700 text-sm font-semibold transition-colors px-4 py-2 rounded-xl hover:bg-blue-50`}>
              View All
            </button>
          </div>
          
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : recentExpenses.length > 0 ? (
              recentExpenses.map((expense, index) => (
                <motion.div 
                  key={expense.id} 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.01 }}
                  className={`flex items-center justify-between p-5 rounded-2xl border ${currentColors.borderLight} ${currentColors.hoverBg} transition-all duration-200 cursor-pointer hover:shadow-md`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl flex items-center justify-center shadow-lg">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className={`${currentColors.text} font-semibold text-lg`}>
                        {expense.name}
                      </p>
                      <p className={`${currentColors.textSecondary} text-sm`}>
                        {expense.group} • {expense.date}
                      </p>
                    </div>
                  </div>
                  <p className={`${currentColors.text} font-bold text-xl`}>
                    {expense.amount}
                  </p>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8">
                <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className={`${currentColors.textSecondary} text-lg`}>No expenses yet</p>
                <p className={`${currentColors.textSecondary} text-sm`}>Add your first expense to get started</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions section */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className={`${currentColors.cardBg} rounded-3xl p-8 border ${currentColors.border} shadow-lg hover:shadow-xl transition-all duration-300 h-fit`}
        >
          <h2 className={`${currentColors.text} text-2xl font-bold mb-8`}>Quick Actions</h2>
          
          <div className="space-y-4">
            {/* Add Expense Button */}
            <motion.button
              onClick={openExpenseForm}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full ${currentColors.accent} ${currentColors.accentHover} text-white p-5 rounded-2xl flex items-center space-x-4 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold text-lg relative overflow-hidden group`}
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl opacity-0 group-hover:opacity-100 blur-sm transition-opacity duration-300"></div>
              <div className="relative flex items-center space-x-4">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Plus className="w-6 h-6" />
                </div>
                <span>Add New Expense</span>
              </div>
            </motion.button>
            
            {/* Create Group Button */}
            <motion.button
              onClick={() => setIsCreateGroupModalOpen(true)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full border-2 border-dashed ${currentColors.border} ${currentColors.text} p-5 rounded-2xl flex items-center space-x-4 transition-all duration-200 hover:border-blue-400 hover:text-blue-400 hover:bg-blue-50 font-medium text-lg`}
            >
              <div className="p-2 bg-gray-100 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <span>Create Group</span>
            </motion.button>
            
            {/* Analytics Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full border-2 border-dashed ${currentColors.border} ${currentColors.text} p-5 rounded-2xl flex items-center space-x-4 transition-all duration-200 hover:border-purple-400 hover:text-purple-400 hover:bg-purple-50 font-medium text-lg`}
            >
              <div className="p-2 bg-gray-100 rounded-xl">
                <BarChart3 className="w-6 h-6" />
              </div>
              <span>View Analytics</span>
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* MODALS */}
      <CreateGroupModal 
        isOpen={isCreateGroupModalOpen}
        onClose={() => setIsCreateGroupModalOpen(false)}
        onCreateGroup={handleCreateGroup}
      />

      <AnimatePresence>
        {isExpenseFormOpen && (
          <ExpenseForm 
            onClose={closeExpenseForm}
            onSubmit={handleExpenseSubmitted}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default MainContent;
