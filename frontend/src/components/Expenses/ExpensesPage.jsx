// src/components/Expenses/ExpensesPage.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  Search, 
  Calendar,
  Tag,
  TrendingUp,
  Filter,
  Plus
} from 'lucide-react';
import { useTheme } from '@context/ThemeContext';
import ExpenseForm from '@components/ExpenseForm';
import api from '@services/api';

const ExpensesPage = () => {
  const { currentColors } = useTheme();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/expenses');
      if (response.data.success) {
        // ✅ FIXED: Ensure expenses is always an array
        const expensesData = Array.isArray(response.data.expenses) ? response.data.expenses : [];
        console.log('Expenses fetched:', expensesData);
        setExpenses(expensesData);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleExpenseSubmitted = (newExpense) => {
    // ✅ FIXED: Refresh expenses instead of adding directly
    fetchExpenses();
    setIsExpenseFormOpen(false);
  };

  // ✅ FIXED: Safe category extraction function
  const getCategoryName = (expense) => {
    if (expense.category && typeof expense.category === 'object') {
      return expense.category.name || 'Other';
    }
    return expense.category || 'Other';
  };

  // ✅ FIXED: Filter expenses with safe property access
  const filteredExpenses = expenses.filter(expense => {
    if (!expense) return false;
    
    const matchesSearch = (expense.title && expense.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (expense.description && expense.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const categoryName = getCategoryName(expense);
    const matchesCategory = selectedCategory === '' || categoryName === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // ✅ FIXED: Get unique categories safely
  const categories = [...new Set(expenses.map(expense => getCategoryName(expense)).filter(Boolean))];
  const totalAmount = filteredExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);

  return (
    <div className="p-6">
      {/* ✅ Page Header with Horizontal Divider */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-3xl font-bold ${currentColors.text}`}>My Expenses</h1>
            <p className={`${currentColors.textSecondary} text-lg mt-2`}>
              Track and manage all your expenses
            </p>
          </div>
          <button 
            onClick={() => setIsExpenseFormOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>Add Expense</span>
          </button>
        </div>
        
        {/* ✅ Horizontal Divider Line */}
        <div className={`mt-6 border-b ${currentColors.border} opacity-30`}></div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${currentColors.cardBg} rounded-xl p-6 border ${currentColors.border} shadow-lg`}
        >
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className={`${currentColors.textSecondary} text-sm font-medium`}>Total Expenses</p>
              <p className={`${currentColors.text} text-2xl font-bold`}>₹{totalAmount.toLocaleString()}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`${currentColors.cardBg} rounded-xl p-6 border ${currentColors.border} shadow-lg`}
        >
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-green-400 to-green-600 rounded-xl">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className={`${currentColors.textSecondary} text-sm font-medium`}>Total Count</p>
              <p className={`${currentColors.text} text-2xl font-bold`}>{filteredExpenses.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`${currentColors.cardBg} rounded-xl p-6 border ${currentColors.border} shadow-lg`}
        >
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-r from-purple-400 to-purple-600 rounded-xl">
              <Tag className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className={`${currentColors.textSecondary} text-sm font-medium`}>Categories</p>
              <p className={`${currentColors.text} text-2xl font-bold`}>{categories.length}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${currentColors.textSecondary}`} />
          <input
            type="text"
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-10 pr-4 py-3 w-full ${currentColors.cardBg} border ${currentColors.border} rounded-xl ${currentColors.text} placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all duration-200`}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className={`px-4 py-3 ${currentColors.cardBg} border ${currentColors.border} rounded-xl ${currentColors.text} focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all duration-200`}
        >
          <option value="">All Categories</option>
          {categories.map((category, index) => (
            <option key={`category-${index}-${category}`} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Expenses List */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredExpenses.length > 0 ? (
        <div className="space-y-4">
          {filteredExpenses.map((expense, index) => {
            // ✅ FIXED: Create unique key and safe values
            const uniqueKey = `expense-${expense.id || index}-${Date.now()}`;
            const categoryName = getCategoryName(expense);
            const displayDate = expense.date || expense.created_at || new Date().toISOString();
            
            return (
              <motion.div
                key={uniqueKey}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.01 }}
                className={`${currentColors.cardBg} rounded-xl p-6 border ${currentColors.border} shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-gradient-to-r from-blue-400 to-purple-400 rounded-xl flex items-center justify-center shadow-lg">
                      <DollarSign className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-semibold text-lg ${currentColors.text} mb-1`}>
                        {expense.title || 'Untitled Expense'}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className={`flex items-center space-x-1 ${currentColors.textSecondary}`}>
                          <Tag className="w-4 h-4" />
                          <span>{categoryName}</span>
                        </span>
                        <span className={`flex items-center space-x-1 ${currentColors.textSecondary}`}>
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(displayDate).toLocaleDateString()}</span>
                        </span>
                      </div>
                      {expense.description && (
                        <p className={`${currentColors.textSecondary} text-sm mt-1`}>
                          {expense.description}
                        </p>
                      )}
                      
                      {/* ✅ ADDED: Display tags if available */}
                      {expense.tags && Array.isArray(expense.tags) && expense.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {expense.tags.map((tag, tagIndex) => (
                            <span
                              key={`${uniqueKey}-tag-${tagIndex}`}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs"
                              style={{
                                backgroundColor: (tag.color || '#3498db') + '20',
                                color: tag.color || '#3498db',
                                border: `1px solid ${tag.color || '#3498db'}`
                              }}
                            >
                              {tag.name || 'Tag'}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold text-2xl ${currentColors.text}`}>
                      ₹{expense.amount ? parseFloat(expense.amount).toFixed(2) : '0.00'}
                    </div>
                    {(expense.group_name || (expense.group && expense.group.name)) && (
                      <div className={`text-sm ${currentColors.textSecondary}`}>
                        {expense.group_name || expense.group.name}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="w-32 h-32 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
            <DollarSign className="w-16 h-16 text-gray-400" />
          </div>
          <h3 className={`text-2xl font-semibold ${currentColors.text} mb-2`}>
            No expenses found
          </h3>
          <p className={`${currentColors.textSecondary} mb-6 max-w-md mx-auto`}>
            {searchTerm || selectedCategory 
              ? "Try adjusting your search or filter criteria" 
              : "Start tracking your expenses by adding your first expense"}
          </p>
          <button 
            onClick={() => setIsExpenseFormOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 mx-auto shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>Add First Expense</span>
          </button>
        </motion.div>
      )}

      {/* Expense Form Modal */}
      {isExpenseFormOpen && (
        <ExpenseForm 
          onClose={() => setIsExpenseFormOpen(false)}
          onSubmit={handleExpenseSubmitted}
        />
      )}
    </div>
  );
};

export default ExpensesPage;
