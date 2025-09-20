// src/components/Groups/GroupsPage.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { 
  Users, 
  Plus, 
  UserPlus, 
  Settings, 
  MoreVertical,
  Crown,
  Calendar,
  DollarSign,
  TrendingUp
} from 'lucide-react';
import { useTheme } from '@context/ThemeContext';
import CreateGroupModal from '@components/Groups/CreateGroupModal';
import InviteMembersModal from '@components/Groups/InviteMembersModal';
import GroupSettingsModal from '@components/Groups/GroupSettingsModal';
import api from '@services/api';

const GroupsPage = () => {
  const { currentColors } = useTheme();
  const location = useLocation();
  
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);

  // ✅ Fetch groups on component mount
  useEffect(() => {
    fetchGroups();
  }, []);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const response = await api.get('/groups');
      if (response.data.success) {
        setGroups(response.data.groups || []);
      }
    } catch (error) {
      console.error('❌ Error fetching groups:', error);
      if (error.response?.status !== 401) {
        alert('Failed to load groups. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (newGroupData) => {
    try {
      const response = await api.post('/groups', newGroupData);
      if (response.data.success) {
        setGroups(prev => [...prev, response.data.group]);
        setIsCreateModalOpen(false);
        showSuccessToast('Group created successfully!');
      }
    } catch (error) {
      console.error('❌ Error creating group:', error);
      alert('Failed to create group. Please try again.');
    }
  };

  const handleInviteMembers = (inviteData) => {
    console.log('Sending invites:', inviteData);
    showSuccessToast('Invitations sent successfully!');
  };

  const openInviteModal = (group) => {
    setSelectedGroup(group);
    setIsInviteModalOpen(true);
  };

  const openSettingsModal = (group) => {
    setSelectedGroup(group);
    setIsSettingsModalOpen(true);
  };

  const handleUpdateGroup = (updatedGroup) => {
    setGroups(prev => prev.map(g => 
      g.id === updatedGroup.id ? updatedGroup : g
    ));
    showSuccessToast('Group updated successfully!');
  };

  const handleDeleteGroup = async (groupId) => {
    try {
      const response = await api.delete(`/groups/${groupId}`);
      if (response.data.success) {
        setGroups(prev => prev.filter(g => g.id !== groupId));
        setIsSettingsModalOpen(false);
        showSuccessToast('Group deleted successfully!');
      }
    } catch (error) {
      console.error('❌ Error deleting group:', error);
      alert('Failed to delete group. Please try again.');
    }
  };

  const showSuccessToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-lg shadow-lg';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 3000);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 30,
      scale: 0.95
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    }
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className={`mt-4 ${currentColors.textSecondary}`}>Loading groups...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* NO DashboardLayout wrapper here - Layout component handles navigation */}
      
      <motion.div 
        className="w-full"
        initial="hidden"
        animate="visible"
        key={location.pathname}
      >
        {/* Header */}
        <motion.div 
          className="flex items-center justify-between mb-8"
          variants={headerVariants}
        >
          <div>
            <h1 className={`text-3xl font-bold ${currentColors.text} tracking-tight`}>Groups</h1>
            <p className={`${currentColors.textSecondary} text-lg mt-2`}>
              Manage your expense groups and invite members
            </p>
          </div>
          
          <motion.button
            onClick={() => setIsCreateModalOpen(true)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ 
              opacity: 1, 
              x: 0,
              transition: { delay: 0.3, duration: 0.4 }
            }}
          >
            <Plus className="w-5 h-5" />
            <span>Create New Group</span>
          </motion.button>
        </motion.div>

        {/* HORIZONTAL DIVIDER - ADDED HERE */}
        <div className="w-full border-b border-gray-200 my-6"></div>

        {/* Groups Grid */}
        <AnimatePresence>
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {groups.map((group, index) => (
              <motion.div
                key={`group-${group.id}`}
                variants={cardVariants}
                whileHover={{ 
                  scale: 1.02,
                  y: -5,
                  transition: { duration: 0.2 }
                }}
                className={`${currentColors.cardBg} rounded-3xl p-6 border ${currentColors.border} shadow-lg hover:shadow-xl transition-all duration-300`}
              >
                {/* Group Header */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className={`w-16 h-16 bg-gradient-to-r ${group.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                      <Users className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className={`text-xl font-bold ${currentColors.text} mb-1`}>{group.name}</h3>
                      <p className={`${currentColors.textSecondary} text-sm`}>{group.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${group.color} text-white`}>
                          {group.categoryLabel}
                        </span>
                        {group.isAdmin && (
                          <div className="flex items-center space-x-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                            <Crown className="w-3 h-3" />
                            <span className="text-xs font-medium">Admin</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <button className={`p-2 rounded-xl ${currentColors.hoverBg} ${currentColors.text} transition-colors`}>
                    <MoreVertical className="w-5 h-5" />
                  </button>
                </div>

                {/* Group Stats */}
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex items-center space-x-3">
                      <DollarSign className="w-5 h-5 text-blue-500" />
                      <span className={`font-medium ${currentColors.text}`}>Total Expenses</span>
                    </div>
                    <span className={`font-bold ${currentColors.text} text-lg`}>
                      {formatCurrency(group.totalExpenses)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-green-50 to-blue-50">
                    <div className="flex items-center space-x-3">
                      <TrendingUp className="w-5 h-5 text-green-500" />
                      <span className={`font-medium ${currentColors.text}`}>Your Balance</span>
                    </div>
                    <span className={`font-bold text-lg ${group.yourBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(Math.abs(group.yourBalance))}
                      <span className="text-sm ml-1">
                        {group.yourBalance >= 0 ? 'you are owed' : 'you owe'}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Group Info */}
                <div className="flex items-center justify-between mb-6 p-4 rounded-2xl bg-gray-50/50">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span className={`text-sm ${currentColors.textSecondary}`}>
                      {group.members} member{group.members !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className={`text-sm ${currentColors.textSecondary}`}>
                      {formatDate(group.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <motion.button
                    onClick={() => openInviteModal(group)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2 shadow-md hover:shadow-lg"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Invite</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => openSettingsModal(group)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex-1 border-2 ${currentColors.border} ${currentColors.text} py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2 hover:bg-gray-50`}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </motion.button>
                </div>
              </motion.div>
            ))}

            {/* Empty State */}
            {groups.length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`col-span-full ${currentColors.cardBg} rounded-3xl p-12 border-2 border-dashed ${currentColors.border} text-center`}
              >
                <div className="w-24 h-24 bg-gradient-to-r from-blue-400 to-purple-400 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Users className="w-12 h-12 text-white" />
                </div>
                <h3 className={`text-2xl font-bold ${currentColors.text} mb-4`}>No Groups Yet</h3>
                <p className={`${currentColors.textSecondary} text-lg mb-8 max-w-md mx-auto`}>
                  Create your first group to start splitting expenses with friends, roommates, or colleagues.
                </p>
                <motion.button
                  onClick={() => setIsCreateModalOpen(true)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-3 mx-auto"
                >
                  <Plus className="w-5 h-5" />
                  <span>Create Your First Group</span>
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Modals */}
        <CreateGroupModal 
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreateGroup={handleCreateGroup}
        />
        
        <InviteMembersModal 
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          group={selectedGroup}
          onInviteMembers={handleInviteMembers}
        />
        
        <GroupSettingsModal 
          isOpen={isSettingsModalOpen}
          onClose={() => setIsSettingsModalOpen(false)}
          group={selectedGroup}
          onUpdateGroup={handleUpdateGroup}
          onDeleteGroup={handleDeleteGroup}
        />
      </motion.div>
    </div>
  );
};

export default GroupsPage;
