import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, X, Plus, Users, Calculator, Percent, DivideSquare, Tag } from 'lucide-react';
import api from '../services/api';

// ✅ FIXED: TagInput Component with proper error handling
const TagInput = ({ tags, onChange, placeholder = "Add tags..." }) => {
  const [inputValue, setInputValue] = useState('');
  const [availableTags, setAvailableTags] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAvailableTags();
  }, []);

  const fetchAvailableTags = async () => {
    try {
      const response = await fetch('/api/tags', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableTags(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching tags:', error);
      setAvailableTags([]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const addTag = async () => {
    const tagName = inputValue.trim().toLowerCase();
    if (!tagName || tags.find(t => t.name === tagName)) return;

    // Check if tag exists in database
    let existingTag = availableTags.find(t => t.name === tagName);
    
    if (!existingTag) {
      // Create new tag
      setLoading(true);
      try {
        const response = await fetch('/api/tags', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({ 
            name: tagName,
            color: `#${Math.floor(Math.random()*16777215).toString(16)}`
          })
        });
        
        if (response.ok) {
          existingTag = await response.json();
          setAvailableTags([...availableTags, existingTag]);
        }
      } catch (error) {
        console.error('Error creating tag:', error);
        return;
      }
      setLoading(false);
    }

    if (existingTag) {
      onChange([...tags, existingTag]);
      setInputValue('');
    }
  };

  const removeTag = (indexToRemove) => {
    onChange(tags.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-900 block">
        Tags
        <span className="text-xs text-gray-500 font-normal ml-2">
          (Press Enter or comma to add)
        </span>
      </label>
      
      <div className="flex flex-wrap items-center gap-2 p-3 border-2 border-gray-200 rounded-xl bg-white min-h-[48px] focus-within:border-blue-400 transition-all">
        {/* Display selected tags */}
        {Array.isArray(tags) && tags.map((tag, index) => (
          <span
            key={`selected-tag-${tag.id || index}-${tag.name || 'unknown'}`}
            className="inline-flex items-center gap-1 px-3 py-1 text-sm rounded-full"
            style={{ 
              backgroundColor: (tag.color || '#3498db') + '20', 
              color: tag.color || '#3498db',
              border: `1px solid ${tag.color || '#3498db'}`
            }}
          >
            <Tag className="w-3 h-3" />
            {tag.name || 'Unknown'}
            <button
              type="button"
              onClick={() => removeTag(index)}
              className="ml-1 hover:bg-black/10 rounded-full p-0.5 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        
        {/* Tag input */}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          placeholder={tags.length === 0 ? placeholder : ""}
          className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-sm"
          disabled={loading}
        />
        {loading && <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />}
      </div>
      
      {/* ✅ FIXED: Suggested tags section */}
      {availableTags.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs text-gray-500">
          <span>Suggested:</span>
          {availableTags.slice(0, 5).map((tag, index) => (
            <React.Fragment key={`suggested-tag-${tag.id || index}`}>
              {index > 0 && <span>,</span>}
              <button
                type="button"
                onClick={() => {
                  if (!tags.find(t => t.id === tag.id)) {
                    onChange([...tags, tag]);
                  }
                }}
                className="hover:text-blue-600 hover:underline cursor-pointer"
              >
                {tag.name || 'Unknown'}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};

const ExpenseForm = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category_id: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    group_id: '',
    tags: [],
  });

  const [categories, setCategories] = useState([]);
  const [groups, setGroups] = useState([]);
  const [groupMembers, setGroupMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [suggestedCategory, setSuggestedCategory] = useState(null);

  // Split-related state
  const [splitType, setSplitType] = useState('equal');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [customSplits, setCustomSplits] = useState({});

  useEffect(() => {
    fetchCategories();
    fetchGroups();
  }, []);

  useEffect(() => {
    if (formData.group_id) {
      fetchGroupMembers(formData.group_id);
    }
  }, [formData.group_id]);

  // ✅ METHOD 2: Enhanced useEffect with DELAY to ensure complete text is captured
  useEffect(() => {
    console.log('🔄 Smart categorization useEffect triggered with delay');
    console.log('📊 Current state:', {
      title: formData.title,
      description: formData.description,
      category_id: formData.category_id,
      categoriesLoaded: categories.length
    });
    
    // ✅ Add delay to ensure complete text is captured before making API call
    const timeoutId = setTimeout(() => {
      // Only trigger if we don't have a category selected and have some text
      if (!formData.category_id && (formData.title || formData.description) && categories.length > 0) {
        const text = (formData.title + ' ' + formData.description).trim();
        console.log('🎯 Frontend sending text to API after 500ms delay:', text);
        console.log('📏 Text length:', text.length);
        getSuggestion(text);
      } else {
        console.log('⏭️ Skipping suggestion because:', {
          hasCategory: !!formData.category_id,
          hasText: !!(formData.title || formData.description),
          categoriesLoaded: categories.length > 0
        });
      }
    }, 500); // ✅ 500ms delay to ensure complete text input

    // ✅ Cleanup timeout on dependency change
    return () => {
      console.log('🧹 Clearing timeout for smart categorization');
      clearTimeout(timeoutId);
    };
  }, [formData.title, formData.description, formData.category_id, categories.length]);

  // ✅ ENHANCED: Smart categorization with comprehensive debugging
  const getSuggestion = async (text) => {
    console.log('🚀 getSuggestion called with complete text:', text, 'length:', text?.length);
    
    if (!text || text.length < 3) {
      console.log('❌ Text too short, returning early');
      return;
    }
    
    try {
      console.log('🔍 Making API call to /api/categories/suggest...');
      console.log('📤 Sending to backend:', { description: text });
      
      const response = await fetch('/api/categories/suggest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ description: text })
      });
      
      console.log('📡 API Response status:', response.status, response.ok);
      
      if (response.ok) {
        const data = await response.json();
        console.log('🎯 Suggestion received:', data);
        console.log('📊 Available categories:', categories.map(c => `${c.id}:${c.name}`));
        
        setSuggestedCategory(data.suggested_category);
        
        // ✅ FIXED: Convert to string for comparison and ensure categories are loaded
        if (!formData.category_id && data.suggested_category && categories.length > 0) {
          const categoryId = String(data.suggested_category);
          const foundCategory = categories.find(c => String(c.id) === categoryId);
          
          console.log('✅ Auto-setting category_id to:', categoryId);
          console.log('📋 Found category:', foundCategory?.name);
          
          setFormData(prev => ({
            ...prev,
            category_id: categoryId
          }));
        } else {
          console.log('❌ Not setting category because:', {
            hasExistingCategory: !!formData.category_id,
            hasSuggestion: !!data.suggested_category,
            categoriesLoaded: categories.length > 0,
            suggestedId: data.suggested_category
          });
        }
      } else {
        console.error('❌ API call failed:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('❌ Error getting suggestion:', error);
    }
  };

  const handleTagsChange = (newTags) => {
    setFormData(prev => ({
      ...prev,
      tags: Array.isArray(newTags) ? newTags : []
    }));
  };

  const fetchCategories = async () => {
    try {
      console.log('📂 Fetching categories...');
      const response = await fetch('/api/categories', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('📂 Categories fetched:', data.length, 'categories');
        setCategories(Array.isArray(data) ? data : []);
      } else {
        console.log('📂 Using fallback categories');
        setCategories([
          { id: 1, name: 'food', color: '#FF6B6B' },
          { id: 2, name: 'travel', color: '#A855F7' },
          { id: 3, name: 'roommates', color: '#10B981' },
          { id: 4, name: 'entertainment', color: '#F59E0B' },
          { id: 5, name: 'utilities', color: '#3B82F6' },
          { id: 6, name: 'shopping', color: '#EC4899' },
          { id: 7, name: 'healthcare', color: '#EF4444' },
          { id: 8, name: 'groceries', color: '#22C55E' },
          { id: 9, name: 'transportation', color: '#8B5CF6' },
          { id: 10, name: 'other', color: '#6B7280' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([
        { id: 1, name: 'food', color: '#FF6B6B' },
        { id: 2, name: 'travel', color: '#A855F7' },
        { id: 3, name: 'roommates', color: '#10B981' },
        { id: 4, name: 'entertainment', color: '#F59E0B' },
        { id: 5, name: 'utilities', color: '#3B82F6' },
        { id: 6, name: 'shopping', color: '#EC4899' },
        { id: 7, name: 'healthcare', color: '#EF4444' },
        { id: 8, name: 'groceries', color: '#22C55E' },
        { id: 9, name: 'transportation', color: '#8B5CF6' },
        { id: 10, name: 'other', color: '#6B7280' }
      ]);
    }
  };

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

  const fetchGroupMembers = async (groupId) => {
    try {
      const response = await api.get(`/groups/${groupId}/members`);
      if (response.data.success) {
        setGroupMembers(response.data.members || []);
        if (splitType === 'equal') {
          setSelectedMembers(response.data.members.map(member => member.id));
        }
      }
    } catch (error) {
      console.error('Error fetching group members:', error);
      setGroupMembers([]);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.amount || isNaN(formData.amount) || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }
    
    if (!formData.category_id) {
      newErrors.category_id = 'Please select a category';
    }
    
    if (!formData.group_id) {
      newErrors.group_id = 'Please select a group';
    }

    if (selectedMembers.length === 0) {
      newErrors.members = 'Please select at least one member to split with';
    }

    // Validate custom splits
    if (splitType === 'exact') {
      const totalCustomAmount = Object.values(customSplits).reduce((sum, amount) => sum + (parseFloat(amount) || 0), 0);
      const expenseAmount = parseFloat(formData.amount);
      if (Math.abs(totalCustomAmount - expenseAmount) > 0.01) {
        newErrors.splits = `Custom splits (₹${totalCustomAmount.toFixed(2)}) must equal expense amount (₹${expenseAmount.toFixed(2)})`;
      }
    }

    if (splitType === 'percentage') {
      const totalPercentage = Object.values(customSplits).reduce((sum, percent) => sum + (parseFloat(percent) || 0), 0);
      if (Math.abs(totalPercentage - 100) > 0.1) {
        newErrors.splits = `Percentages must total 100% (currently ${totalPercentage.toFixed(1)}%)`;
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ✅ ENHANCED: Handle form changes with better logging
  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log('📝 Form field changed:', name, '=', value);
    
    // If user manually changes category, clear the suggested category
    if (name === 'category_id') {
      setSuggestedCategory(null);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSplitTypeChange = (type) => {
    setSplitType(type);
    setCustomSplits({});
    setErrors(prev => ({ ...prev, splits: '' }));
    
    if (type === 'equal' && groupMembers.length > 0) {
      setSelectedMembers(groupMembers.map(member => member.id));
    }
  };

  const handleMemberToggle = (memberId) => {
    setSelectedMembers(prev => {
      const newSelection = prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId];
      
      if (!prev.includes(memberId)) {
        setCustomSplits(prevSplits => ({
          ...prevSplits,
          [memberId]: splitType === 'percentage' ? '' : ''
        }));
      } else {
        setCustomSplits(prevSplits => {
          const newSplits = { ...prevSplits };
          delete newSplits[memberId];
          return newSplits;
        });
      }
      
      return newSelection;
    });
  };

  const handleCustomSplitChange = (memberId, value) => {
    setCustomSplits(prev => ({
      ...prev,
      [memberId]: value
    }));
  };

  const calculateSplitPreview = () => {
    const amount = parseFloat(formData.amount) || 0;
    const preview = {};
    
    if (splitType === 'equal') {
      const splitAmount = amount / selectedMembers.length;
      selectedMembers.forEach(memberId => {
        const member = groupMembers.find(m => m.id === memberId);
        preview[memberId] = {
          name: member?.name || 'Unknown',
          amount: splitAmount,
          percentage: (splitAmount / amount) * 100
        };
      });
    } else if (splitType === 'exact') {
      selectedMembers.forEach(memberId => {
        const member = groupMembers.find(m => m.id === memberId);
        const splitAmount = parseFloat(customSplits[memberId]) || 0;
        preview[memberId] = {
          name: member?.name || 'Unknown',
          amount: splitAmount,
          percentage: amount > 0 ? (splitAmount / amount) * 100 : 0
        };
      });
    } else if (splitType === 'percentage') {
      selectedMembers.forEach(memberId => {
        const member = groupMembers.find(m => m.id === memberId);
        const percentage = parseFloat(customSplits[memberId]) || 0;
        const splitAmount = (amount * percentage) / 100;
        preview[memberId] = {
          name: member?.name || 'Unknown',
          amount: splitAmount,
          percentage: percentage
        };
      });
    }
    
    return preview;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      const submitData = {
        title: formData.title,
        amount: formData.amount,
        category_id: formData.category_id,
        description: formData.description,
        date: formData.date,
        group_id: formData.group_id,
        tags: Array.isArray(formData.tags) ? formData.tags.map(tag => tag.id).filter(id => id) : [],
        splitType: splitType,
        splits: selectedMembers.map(memberId => {
          let amount;
          if (splitType === 'equal') {
            amount = parseFloat(formData.amount) / selectedMembers.length;
          } else if (splitType === 'exact') {
            amount = parseFloat(customSplits[memberId]) || 0;
          } else if (splitType === 'percentage') {
            const percentage = parseFloat(customSplits[memberId]) || 0;
            amount = (parseFloat(formData.amount) * percentage) / 100;
          }
          
          return {
            userId: memberId,
            amount: amount
          };
        })
      };

      console.log('Submitting expense with tags and splits:', submitData);

      const response = await api.post('/expenses', submitData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        console.log('Expense with tags and splits added successfully!', response.data);
        
        if (onSubmit) {
          onSubmit(response.data.expense);
        }
        
        // Reset form
        setFormData({
          title: '',
          amount: '',
          category_id: '',
          description: '',
          date: new Date().toISOString().split('T')[0],
          group_id: '',
          tags: [],
        });
        setSplitType('equal');
        setSelectedMembers([]);
        setCustomSplits({});
        setSuggestedCategory(null);
        
        if (onClose) {
          onClose();
        }
      } else {
        setErrors({ general: response.data.error || 'Failed to add expense' });
      }
    } catch (error) {
      console.error('Error adding expense:', error);
      let errorMessage = 'Failed to add expense. Please check your connection.';
      
      if (error.response && error.response.data && error.response.data.error) {
        errorMessage = error.response.data.error;
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const splitPreview = calculateSplitPreview();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-800 via-gray-900 to-black p-6 rounded-t-xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <DollarSign className="w-8 h-8 text-blue-400 mr-3" />
              <div>
                <h2 className="text-2xl font-bold text-white">Add New Expense</h2>
                <p className="text-gray-300 text-sm">Track and split expenses with your group</p>
              </div>
            </div>
            <button 
              className="text-gray-300 hover:text-white hover:bg-gray-700 p-2 rounded-xl transition-all duration-200"
              onClick={onClose}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex">
          {/* Form Section */}
          <div className="flex-1 p-6 bg-gray-50">
            {/* Error Display */}
            {errors.general && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-6"
              >
                {errors.general}
              </motion.div>
            )}

            <div className="space-y-6">
              {/* Basic Expense Details */}
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Expense Details
                  {formData.category_id && suggestedCategory && String(formData.category_id) === String(suggestedCategory) && (
                    <span className="ml-2 text-xs text-green-600 font-normal">
                      🎯 Auto-categorized
                    </span>
                  )}
                </h3>
                
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-1">Title</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 bg-white border-2 ${
                        errors.title ? 'border-red-300' : 'border-gray-200'
                      } rounded-xl text-gray-900 focus:outline-none focus:border-blue-400 transition-all`}
                      placeholder="e.g., Pizza delivery, Uber ride, Amazon purchase"
                      required
                    />
                    {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
                  </div>

                  {/* Amount & Date */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-1">Amount</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">₹</span>
                        <input
                          type="number"
                          name="amount"
                          value={formData.amount}
                          onChange={handleChange}
                          className={`w-full pl-10 pr-4 py-3 bg-white border-2 ${
                            errors.amount ? 'border-red-300' : 'border-gray-200'
                          } rounded-xl text-gray-900 focus:outline-none focus:border-blue-400 transition-all`}
                          placeholder="0.00"
                          step="0.01"
                          required
                        />
                      </div>
                      {errors.amount && <p className="text-red-500 text-sm mt-1">{errors.amount}</p>}
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-1">Date</label>
                      <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-white border-2 border-gray-200 focus:border-blue-400 rounded-xl text-gray-900 focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Category & Group */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-1">
                        Category
                        <span className="text-xs text-gray-500 font-normal ml-2">
                          (Auto-suggests as you type)
                        </span>
                      </label>
                      <select
                        name="category_id"
                        value={formData.category_id}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 bg-white border-2 ${
                          errors.category_id ? 'border-red-300' : 'border-gray-200'
                        } rounded-xl text-gray-900 focus:outline-none focus:border-blue-400 transition-all`}
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map(category => (
                          <option key={`category-${category.id}`} value={category.id}>
                            {(category.name || 'Unknown').charAt(0).toUpperCase() + (category.name || 'Unknown').slice(1)}
                          </option>
                        ))}
                      </select>
                      {errors.category_id && <p className="text-red-500 text-sm mt-1">{errors.category_id}</p>}
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-900 block mb-1">Group</label>
                      <select
                        name="group_id"
                        value={formData.group_id}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 bg-white border-2 ${
                          errors.group_id ? 'border-red-300' : 'border-gray-200'
                        } rounded-xl text-gray-900 focus:outline-none focus:border-blue-400 transition-all`}
                        required
                      >
                        <option value="">Select Group</option>
                        {groups.map(group => (
                          <option key={`group-${group.id}`} value={group.id}>
                            {group.name || 'Unknown Group'}
                          </option>
                        ))}
                      </select>
                      {errors.group_id && <p className="text-red-500 text-sm mt-1">{errors.group_id}</p>}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-1">Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      placeholder="Add notes about this expense..."
                      rows="2"
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 focus:border-blue-400 rounded-xl text-gray-900 focus:outline-none transition-all resize-none"
                    />
                  </div>

                  {/* ✅ FIXED: Tags Input */}
                  <TagInput
                    tags={formData.tags}
                    onChange={handleTagsChange}
                    placeholder="Add tags like work, personal, urgent..."
                  />
                </div>
              </div>

              {/* Split Configuration */}
              {formData.group_id && groupMembers.length > 0 && (
                <div className="bg-white rounded-xl p-6 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Calculator className="w-5 h-5 mr-2" />
                    Split Configuration
                  </h3>

                  {/* Split Type Selection */}
                  <div className="mb-6">
                    <label className="text-sm font-medium text-gray-900 block mb-3">Split Type</label>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => handleSplitTypeChange('equal')}
                        className={`p-4 rounded-xl border-2 text-center transition-all ${
                          splitType === 'equal'
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <DivideSquare className="w-6 h-6 mx-auto mb-2" />
                        <div className="font-medium">Equal Split</div>
                        <div className="text-xs text-gray-500">Split evenly</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSplitTypeChange('exact')}
                        className={`p-4 rounded-xl border-2 text-center transition-all ${
                          splitType === 'exact'
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <DollarSign className="w-6 h-6 mx-auto mb-2" />
                        <div className="font-medium">Exact Amount</div>
                        <div className="text-xs text-gray-500">Custom amounts</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSplitTypeChange('percentage')}
                        className={`p-4 rounded-xl border-2 text-center transition-all ${
                          splitType === 'percentage'
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Percent className="w-6 h-6 mx-auto mb-2" />
                        <div className="font-medium">Percentage</div>
                        <div className="text-xs text-gray-500">Custom percentages</div>
                      </button>
                    </div>
                  </div>

                  {/* Member Selection */}
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-900 block mb-3">
                      Select Members ({selectedMembers.length} selected)
                    </label>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {groupMembers.map(member => (
                        <div
                          key={`member-${member.id}`}
                          className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all cursor-pointer ${
                            selectedMembers.includes(member.id)
                              ? 'border-blue-300 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleMemberToggle(member.id)}
                        >
                          <div className="flex items-center">
                            <div className={`w-4 h-4 rounded border-2 mr-3 flex items-center justify-center ${
                              selectedMembers.includes(member.id)
                                ? 'bg-blue-500 border-blue-500'
                                : 'border-gray-300'
                            }`}>
                              {selectedMembers.includes(member.id) && (
                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{member.name || 'Unknown'}</div>
                              <div className="text-sm text-gray-500">{member.email || 'No email'}</div>
                            </div>
                          </div>

                          {/* Custom Split Input */}
                          {selectedMembers.includes(member.id) && (splitType === 'exact' || splitType === 'percentage') && (
                            <div className="flex items-center">
                              {splitType === 'exact' && <span className="text-gray-500 mr-1">₹</span>}
                              <input
                                type="number"
                                value={customSplits[member.id] || ''}
                                onChange={(e) => handleCustomSplitChange(member.id, e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                className="w-20 px-2 py-1 border border-gray-300 rounded text-center text-sm focus:outline-none focus:border-blue-400"
                                placeholder={splitType === 'percentage' ? '0' : '0.00'}
                                step={splitType === 'percentage' ? '1' : '0.01'}
                              />
                              {splitType === 'percentage' && <span className="text-gray-500 ml-1">%</span>}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    {errors.members && <p className="text-red-500 text-sm mt-1">{errors.members}</p>}
                    {errors.splits && <p className="text-red-500 text-sm mt-1">{errors.splits}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 py-3 px-4 bg-white hover:bg-gray-100 text-gray-700 font-semibold rounded-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-200 disabled:opacity-50"
              >
                Cancel
              </button>
              
              <motion.button
                type="button"
                onClick={handleSubmit}
                disabled={loading || groups.length === 0 || selectedMembers.length === 0}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-2xl"
              >
                <div className="flex items-center justify-center space-x-2">
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Adding...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Add Expense</span>
                    </>
                  )}
                </div>
              </motion.button>
            </div>
          </div>

          {/* Split Preview Panel */}
          {formData.amount && selectedMembers.length > 0 && (
            <div className="w-80 bg-white border-l border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Split Preview
              </h3>

              <div className="space-y-3">
                {Object.entries(splitPreview).map(([memberId, data]) => (
                  <div key={`preview-${memberId}`} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-gray-900">{data.name}</span>
                      <span className="text-lg font-bold text-blue-600">
                        ₹{data.amount.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {data.percentage.toFixed(1)}% of total
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total:</span>
                  <span>₹{parseFloat(formData.amount || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ExpenseForm;
