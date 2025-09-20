import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Users, 
  Home, 
  Plane, 
  Utensils, 
  ShoppingBag, 
  Car, 
  Gamepad2,
  Coffee,
  Heart,
  Briefcase
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const CreateGroupModal = ({ isOpen, onClose, onCreateGroup }) => {
  const { currentColors } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'friends',
    color: 'blue'
  });

  const categories = [
    { id: 'friends', label: 'Friends', icon: Users, color: 'from-blue-400 to-blue-600' },
    { id: 'roommates', label: 'Roommates', icon: Home, color: 'from-green-400 to-green-600' },
    { id: 'travel', label: 'Travel', icon: Plane, color: 'from-purple-400 to-purple-600' },
    { id: 'food', label: 'Food & Dining', icon: Utensils, color: 'from-red-400 to-red-600' },
    { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: 'from-pink-400 to-pink-600' },
    { id: 'transport', label: 'Transport', icon: Car, color: 'from-yellow-400 to-yellow-600' },
    { id: 'entertainment', label: 'Entertainment', icon: Gamepad2, color: 'from-indigo-400 to-indigo-600' },
    { id: 'office', label: 'Office Team', icon: Briefcase, color: 'from-gray-400 to-gray-600' },
  ];

  const colors = [
    { id: 'blue', name: 'Ocean Blue', class: 'from-blue-400 to-blue-600' },
    { id: 'green', name: 'Forest Green', class: 'from-green-400 to-green-600' },
    { id: 'purple', name: 'Royal Purple', class: 'from-purple-400 to-purple-600' },
    { id: 'red', name: 'Sunset Red', class: 'from-red-400 to-red-600' },
    { id: 'pink', name: 'Rose Pink', class: 'from-pink-400 to-pink-600' },
    { id: 'yellow', name: 'Golden Yellow', class: 'from-yellow-400 to-yellow-600' },
    { id: 'indigo', name: 'Deep Indigo', class: 'from-indigo-400 to-indigo-600' },
    { id: 'teal', name: 'Ocean Teal', class: 'from-teal-400 to-teal-600' },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name.trim()) {
      const selectedCategory = categories.find(cat => cat.id === formData.category);
      const selectedColor = colors.find(col => col.id === formData.color);
      
      const newGroup = {
        id: Date.now(),
        name: formData.name,
        description: formData.description,
        category: formData.category,
        categoryLabel: selectedCategory.label,
        icon: selectedCategory.icon,
        color: selectedColor.class,
        members: 1,
        totalExpenses: 0,
        createdAt: new Date().toISOString(),
        isAdmin: true
      };
      
      onCreateGroup(newGroup);
      onClose();
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        category: 'friends',
        color: 'blue'
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={`relative ${currentColors.cardBg} rounded-3xl shadow-2xl border ${currentColors.border} w-full max-w-2xl max-h-[90vh] overflow-hidden`}
        >
          {/* Header */}
          <div className={`p-8 border-b ${currentColors.borderLight} bg-gradient-to-r from-blue-500/5 to-purple-500/5`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-2xl flex items-center justify-center shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${currentColors.text}`}>Create New Group</h2>
                  <p className={`${currentColors.textSecondary} text-sm`}>Start splitting expenses with friends</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className={`p-3 rounded-2xl ${currentColors.text} ${currentColors.hoverBg} transition-all duration-200 hover:scale-110`}
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
            {/* Group Name */}
            <div>
              <label className={`block text-sm font-semibold ${currentColors.text} mb-3`}>
                Group Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Weekend Trip, Office Lunch, Roommate Expenses"
                className={`w-full px-4 py-4 ${currentColors.cardBg} border-2 ${currentColors.border} rounded-2xl ${currentColors.text} placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all duration-200 font-medium`}
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className={`block text-sm font-semibold ${currentColors.text} mb-3`}>
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Brief description of this group (optional)"
                rows={3}
                className={`w-full px-4 py-4 ${currentColors.cardBg} border-2 ${currentColors.border} rounded-2xl ${currentColors.text} placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all duration-200 font-medium resize-none`}
              />
            </div>

            {/* Category Selection */}
            <div>
              <label className={`block text-sm font-semibold ${currentColors.text} mb-4`}>
                Group Category
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {categories.map((category) => (
                  <motion.label
                    key={category.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`relative cursor-pointer`}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={category.id}
                      checked={formData.category === category.id}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className={`p-4 rounded-2xl border-2 transition-all duration-200 ${
                      formData.category === category.id 
                        ? `border-blue-400 bg-blue-50 ${currentColors.text}` 
                        : `border-gray-200 ${currentColors.cardBg} ${currentColors.text} hover:border-gray-300`
                    }`}>
                      <div className={`w-8 h-8 bg-gradient-to-r ${category.color} rounded-xl flex items-center justify-center mb-2 mx-auto`}>
                        <category.icon className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-xs font-medium text-center">{category.label}</p>
                    </div>
                  </motion.label>
                ))}
              </div>
            </div>

            {/* Color Selection */}
            <div>
              <label className={`block text-sm font-semibold ${currentColors.text} mb-4`}>
                Group Color Theme
              </label>
              <div className="flex flex-wrap gap-3">
                {colors.map((color) => (
                  <motion.label
                    key={color.id}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="color"
                      value={color.id}
                      checked={formData.color === color.id}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <div className={`w-12 h-12 bg-gradient-to-r ${color.class} rounded-2xl relative transition-all duration-200 ${
                      formData.color === color.id ? 'ring-4 ring-blue-200 scale-110' : ''
                    }`}>
                      {formData.color === color.id && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Heart className="w-5 h-5 text-white fill-white" />
                        </div>
                      )}
                    </div>
                  </motion.label>
                ))}
              </div>
            </div>
          </form>

          {/* Footer */}
          <div className={`p-8 border-t ${currentColors.borderLight} bg-gray-50/50`}>
            <div className="flex space-x-4">
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex-1 px-6 py-4 border-2 border-gray-200 ${currentColors.text} rounded-2xl font-semibold transition-all duration-200 hover:border-gray-300 hover:bg-gray-50`}
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                onClick={handleSubmit}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={!formData.name.trim()}
                className={`flex-1 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2`}
              >
                <Users className="w-5 h-5" />
                <span>Create Group</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CreateGroupModal;
