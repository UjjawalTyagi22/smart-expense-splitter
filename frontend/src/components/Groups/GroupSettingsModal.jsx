import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Settings, 
  Users, 
  Crown, 
  UserMinus, 
  Edit3, 
  Trash2, 
  Archive,
  Download,
  Camera,
  Globe,
  Bell,
  DollarSign,
  UserPlus,
  Check
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';

const GroupSettingsModal = ({ isOpen, onClose, group, onUpdateGroup, onDeleteGroup }) => {
  const { currentColors } = useTheme();
  const [activeTab, setActiveTab] = useState('general');
  const [editMode, setEditMode] = useState(false);
  
  // Success notification states
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form states
  const [groupName, setGroupName] = useState(group?.name || '');
  const [groupDescription, setGroupDescription] = useState(group?.description || '');
  const [groupCategory, setGroupCategory] = useState(group?.category || 'general');

  // Mock members data - replace with your actual data
  const [members] = useState([
    { id: 1, name: 'You', email: 'you@example.com', role: 'admin', avatar: 'YR', isCurrentUser: true },
    { id: 2, name: 'John Doe', email: 'john@example.com', role: 'member', avatar: 'JD', isCurrentUser: false },
    { id: 3, name: 'Jane Smith', email: 'jane@example.com', role: 'member', avatar: 'JS', isCurrentUser: false },
    { id: 4, name: 'Mike Wilson', email: 'mike@example.com', role: 'member', avatar: 'MW', isCurrentUser: false },
    { id: 5, name: 'Sarah Brown', email: 'sarah@example.com', role: 'member', avatar: 'SB', isCurrentUser: false }
  ]);

  const categories = [
    { value: 'travel', label: 'Travel', color: 'from-purple-400 to-purple-600' },
    { value: 'roommates', label: 'Roommates', color: 'from-green-400 to-green-600' },
    { value: 'friends', label: 'Friends', color: 'from-blue-400 to-blue-600' },
    { value: 'family', label: 'Family', color: 'from-pink-400 to-pink-600' },
    { value: 'work', label: 'Work', color: 'from-orange-400 to-orange-600' },
    { value: 'general', label: 'General', color: 'from-gray-400 to-gray-600' }
  ];

  // FIXED handleSaveChanges using API service
  const handleSaveChanges = async () => {
    setIsSaving(true);
    
    try {
      console.log('🔄 Updating group via API service...');
      
      const cleanGroupId = group.id.toString().split(':')[0];
      console.log('Clean group ID for API call:', cleanGroupId);
      
      const response = await api.put(`/groups/${cleanGroupId}`, {
        name: groupName,
        description: groupDescription,
        category: groupCategory
      });

      console.log('✅ Group update response:', response.data);

      if (response.data.success) {
        const updatedGroup = {
          ...group,
          name: groupName,
          description: groupDescription,
          category: groupCategory
        };

        onUpdateGroup(updatedGroup);
        setEditMode(false);
        setShowSuccessToast(true);
        
        setTimeout(() => setShowSuccessToast(false), 3000);
        
        console.log('🎉 Group updated successfully!');
      } else {
        throw new Error(response.data.error || 'Failed to save changes');
      }
      
    } catch (error) {
      console.error('❌ Group update error:', error.response?.data || error.message);
      
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
      } else {
        alert(`Failed to save changes: ${error.response?.data?.message || error.message}`);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveMember = (memberId) => {
    console.log('Removing member:', memberId);
    // Implement member removal logic
  };

  const handleTransferAdmin = (memberId) => {
    console.log('Transferring admin to:', memberId);
    // Implement admin transfer logic
  };

  const openInviteModal = (group) => {
    console.log('Opening invite modal for group:', group.name);
    onClose();
  };

  if (!isOpen || !group) return null;

  return (
    <>
      {/* Success Toast Notification */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: 300 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -50, x: 300 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed top-4 right-4 z-[60] bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-green-400"
          >
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
              <Check className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-sm">Changes Saved!</p>
              <p className="text-xs text-green-100">Group settings updated successfully</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Modal */}
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className={`${currentColors.cardBg} rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`${currentColors.border} border-b px-6 py-4`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 bg-gradient-to-r ${group.color} rounded-2xl flex items-center justify-center`}>
                    <Settings className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className={`text-2xl font-bold ${currentColors.text}`}>Group Settings</h2>
                    <p className={`${currentColors.textSecondary} text-sm`}>{group.name}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className={`p-2 rounded-xl ${currentColors.hoverBg} ${currentColors.text} transition-colors`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className={`${currentColors.border} border-b px-6`}>
              <div className="flex space-x-6">
                {[
                  { id: 'general', label: 'General', icon: Settings },
                  { id: 'members', label: 'Members', icon: Users },
                  { id: 'advanced', label: 'Advanced', icon: Archive }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : `border-transparent ${currentColors.textSecondary} hover:text-blue-500`
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="font-medium">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="px-6 py-6 overflow-y-auto max-h-[60vh]">
              {activeTab === 'general' && (
                <div className="space-y-6">
                  {/* Group Information */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className={`text-lg font-semibold ${currentColors.text}`}>Group Information</h3>
                      <button
                        onClick={() => setEditMode(!editMode)}
                        className="flex items-center space-x-2 px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        disabled={isSaving}
                      >
                        <Edit3 className="w-4 h-4" />
                        <span>{editMode ? 'Cancel' : 'Edit'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-sm font-medium ${currentColors.text} mb-2`}>
                          Group Name
                        </label>
                        <input
                          type="text"
                          value={groupName}
                          onChange={(e) => setGroupName(e.target.value)}
                          disabled={!editMode}
                          className={`w-full px-4 py-3 rounded-xl border ${currentColors.border} ${currentColors.cardBg} ${currentColors.text} ${
                            editMode ? 'focus:ring-2 focus:ring-blue-500' : 'bg-gray-50'
                          } transition-colors`}
                        />
                      </div>

                      <div>
                        <label className={`block text-sm font-medium ${currentColors.text} mb-2`}>
                          Category
                        </label>
                        <select
                          value={groupCategory}
                          onChange={(e) => setGroupCategory(e.target.value)}
                          disabled={!editMode}
                          className={`w-full px-4 py-3 rounded-xl border ${currentColors.border} ${currentColors.cardBg} ${currentColors.text} ${
                            editMode ? 'focus:ring-2 focus:ring-blue-500' : 'bg-gray-50'
                          } transition-colors`}
                        >
                          {categories.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium ${currentColors.text} mb-2`}>
                        Description
                      </label>
                      <textarea
                        value={groupDescription}
                        onChange={(e) => setGroupDescription(e.target.value)}
                        disabled={!editMode}
                        rows={3}
                        className={`w-full px-4 py-3 rounded-xl border ${currentColors.border} ${currentColors.cardBg} ${currentColors.text} ${
                          editMode ? 'focus:ring-2 focus:ring-blue-500' : 'bg-gray-50'
                        } transition-colors resize-none`}
                      />
                    </div>

                    {/* Save Changes button with loading state */}
                    {editMode && (
                      <div className="flex space-x-3 pt-4">
                        <motion.button
                          onClick={handleSaveChanges}
                          disabled={isSaving}
                          whileHover={{ scale: isSaving ? 1 : 1.02 }}
                          whileTap={{ scale: isSaving ? 1 : 0.98 }}
                          className={`px-6 py-2 rounded-xl transition-colors font-medium flex items-center space-x-2 ${
                            isSaving 
                              ? 'bg-green-400 cursor-not-allowed' 
                              : 'bg-green-500 hover:bg-green-600'
                          } text-white`}
                        >
                          {isSaving ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Saving...</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4" />
                              <span>Save Changes</span>
                            </>
                          )}
                        </motion.button>
                        
                        <button
                          onClick={() => setEditMode(false)}
                          disabled={isSaving}
                          className={`px-6 py-2 border ${currentColors.border} ${currentColors.text} rounded-xl hover:bg-gray-50 transition-colors ${
                            isSaving ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Group Statistics */}
                  <div className={`${currentColors.border} border-t pt-6`}>
                    <h3 className={`text-lg font-semibold ${currentColors.text} mb-4`}>Group Statistics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 rounded-xl bg-blue-50">
                        <div className="text-2xl font-bold text-blue-600">{group.members}</div>
                        <div className="text-sm text-blue-500">Members</div>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-green-50">
                        <div className="text-2xl font-bold text-green-600">₹{group.totalExpenses?.toLocaleString() || 0}</div>
                        <div className="text-sm text-green-500">Total Expenses</div>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-purple-50">
                        <div className="text-2xl font-bold text-purple-600">12</div>
                        <div className="text-sm text-purple-500">Transactions</div>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-orange-50">
                        <div className="text-2xl font-bold text-orange-600">8</div>
                        <div className="text-sm text-orange-500">Days Active</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ✅ RESTORED Members Tab */}
              {activeTab === 'members' && (
                <div className="space-y-6">
                  {/* Members Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`text-lg font-semibold ${currentColors.text}`}>Group Members</h3>
                      <p className={`${currentColors.textSecondary} text-sm`}>
                        Manage group members and their permissions
                      </p>
                    </div>
                    <button
                      onClick={() => openInviteModal(group)}
                      className="flex items-center space-x-2 px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Invite Members</span>
                    </button>
                  </div>

                  {/* Members List */}
                  <div className="space-y-3">
                    {members.map((member) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className={`${currentColors.cardBg} rounded-2xl p-4 border ${currentColors.border} hover:shadow-md transition-all duration-200`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            {/* Member Avatar */}
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-purple-400 rounded-xl flex items-center justify-center">
                              <span className="text-white font-semibold text-sm">{member.avatar}</span>
                            </div>
                            
                            {/* Member Info */}
                            <div>
                              <div className="flex items-center space-x-2">
                                <h4 className={`font-semibold ${currentColors.text}`}>{member.name}</h4>
                                {member.isCurrentUser && (
                                  <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                                    You
                                  </span>
                                )}
                                {member.role === 'admin' && (
                                  <div className="flex items-center space-x-1 px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">
                                    <Crown className="w-3 h-3" />
                                    <span className="text-xs font-medium">Admin</span>
                                  </div>
                                )}
                              </div>
                              <p className={`${currentColors.textSecondary} text-sm`}>{member.email}</p>
                            </div>
                          </div>

                          {/* Member Actions */}
                          <div className="flex items-center space-x-2">
                            {!member.isCurrentUser && (
                              <>
                                {/* Role Change Dropdown */}
                                <select
                                  value={member.role}
                                  onChange={(e) => console.log('Changing role:', member.id, e.target.value)}
                                  className={`px-3 py-2 text-sm border ${currentColors.border} rounded-lg ${currentColors.cardBg} ${currentColors.text} focus:ring-2 focus:ring-blue-500 transition-colors`}
                                >
                                  <option value="member">Member</option>
                                  <option value="admin">Admin</option>
                                </select>

                                {/* Transfer Admin Button */}
                                {group.isAdmin && member.role !== 'admin' && (
                                  <button
                                    onClick={() => handleTransferAdmin(member.id)}
                                    className="px-3 py-2 text-sm bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors flex items-center space-x-1"
                                    title="Transfer Admin Rights"
                                  >
                                    <Crown className="w-3 h-3" />
                                    <span>Make Admin</span>
                                  </button>
                                )}

                                {/* Remove Member Button */}
                                <button
                                  onClick={() => handleRemoveMember(member.id)}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Remove Member"
                                >
                                  <UserMinus className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            
                            {member.isCurrentUser && (
                              <span className={`text-sm ${currentColors.textSecondary} px-3 py-2`}>
                                (That's you!)
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Member Balance */}
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className="flex items-center justify-between">
                            <span className={`text-sm ${currentColors.textSecondary}`}>Balance in this group:</span>
                            <span className={`font-semibold ${Math.random() > 0.5 ? 'text-green-600' : 'text-red-600'}`}>
                              {Math.random() > 0.5 ? '+' : '-'}₹{Math.floor(Math.random() * 1000)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Member Statistics */}
                  <div className={`${currentColors.border} border-t pt-6`}>
                    <h4 className={`text-md font-semibold ${currentColors.text} mb-4`}>Member Statistics</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 rounded-xl bg-blue-50">
                        <div className="text-lg font-bold text-blue-600">{members.length}</div>
                        <div className="text-xs text-blue-500">Total Members</div>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-green-50">
                        <div className="text-lg font-bold text-green-600">
                          {members.filter(m => m.role === 'admin').length}
                        </div>
                        <div className="text-xs text-green-500">Admins</div>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-purple-50">
                        <div className="text-lg font-bold text-purple-600">
                          {members.filter(m => m.role === 'member').length}
                        </div>
                        <div className="text-xs text-purple-500">Members</div>
                      </div>
                      <div className="text-center p-3 rounded-xl bg-orange-50">
                        <div className="text-lg font-bold text-orange-600">5</div>
                        <div className="text-xs text-orange-500">Active</div>
                      </div>
                    </div>
                  </div>

                  {/* Danger Zone for Admins */}
                  {group.isAdmin && (
                    <div className={`${currentColors.border} border-t pt-6`}>
                      <h4 className="text-md font-semibold text-red-600 mb-4">Admin Actions</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-200">
                          <div>
                            <h5 className="font-medium text-red-800">Remove All Members</h5>
                            <p className="text-sm text-red-600">Remove all members except yourself from this group</p>
                          </div>
                          <button
                            onClick={() => console.log('Remove all members')}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                          >
                            Remove All
                          </button>
                        </div>
                        
                        <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl border border-orange-200">
                          <div>
                            <h5 className="font-medium text-orange-800">Transfer Ownership</h5>
                            <p className="text-sm text-orange-600">Transfer admin rights to another member</p>
                          </div>
                          <button
                            onClick={() => console.log('Transfer ownership')}
                            className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm"
                          >
                            Transfer
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ✅ RESTORED Advanced Tab */}
              {activeTab === 'advanced' && (
                <div className="space-y-6">
                  {/* Group Preferences */}
                  <div className="space-y-4">
                    <h3 className={`text-lg font-semibold ${currentColors.text}`}>Group Preferences</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Currency Settings */}
                      <div className={`p-4 border ${currentColors.border} rounded-2xl`}>
                        <div className="flex items-center space-x-3 mb-3">
                          <DollarSign className="w-5 h-5 text-green-500" />
                          <h4 className={`font-semibold ${currentColors.text}`}>Default Currency</h4>
                        </div>
                        <select className={`w-full px-3 py-2 border ${currentColors.border} rounded-lg ${currentColors.cardBg} ${currentColors.text} focus:ring-2 focus:ring-blue-500`}>
                          <option value="INR">Indian Rupee (₹)</option>
                          <option value="USD">US Dollar ($)</option>
                          <option value="EUR">Euro (€)</option>
                          <option value="GBP">British Pound (£)</option>
                        </select>
                      </div>

                      {/* Split Method */}
                      <div className={`p-4 border ${currentColors.border} rounded-2xl`}>
                        <div className="flex items-center space-x-3 mb-3">
                          <Users className="w-5 h-5 text-blue-500" />
                          <h4 className={`font-semibold ${currentColors.text}`}>Default Split Method</h4>
                        </div>
                        <select className={`w-full px-3 py-2 border ${currentColors.border} rounded-lg ${currentColors.cardBg} ${currentColors.text} focus:ring-2 focus:ring-blue-500`}>
                          <option value="equal">Equal Split</option>
                          <option value="percentage">By Percentage</option>
                          <option value="exact">Exact Amounts</option>
                          <option value="shares">By Shares</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Notification Settings */}
                  <div className={`${currentColors.border} border-t pt-6`}>
                    <h3 className={`text-lg font-semibold ${currentColors.text} mb-4`}>Notification Settings</h3>
                    <div className="space-y-4">
                      {[
                        { id: 'newExpense', label: 'New expense added', description: 'Get notified when someone adds a new expense' },
                        { id: 'settlement', label: 'Settlement requests', description: 'Get notified when someone settles up' },
                        { id: 'memberJoin', label: 'New member joins', description: 'Get notified when someone joins the group' },
                        { id: 'groupUpdate', label: 'Group updates', description: 'Get notified when group details are updated' }
                      ].map((setting) => (
                        <div key={setting.id} className={`flex items-center justify-between p-4 border ${currentColors.border} rounded-xl`}>
                          <div className="flex items-center space-x-3">
                            <Bell className="w-5 h-5 text-orange-500" />
                            <div>
                              <h5 className={`font-medium ${currentColors.text}`}>{setting.label}</h5>
                              <p className={`text-sm ${currentColors.textSecondary}`}>{setting.description}</p>
                            </div>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" defaultChecked className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Privacy Settings */}
                  <div className={`${currentColors.border} border-t pt-6`}>
                    <h3 className={`text-lg font-semibold ${currentColors.text} mb-4`}>Privacy & Access</h3>
                    <div className="space-y-4">
                      <div className={`p-4 border ${currentColors.border} rounded-xl`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Globe className="w-5 h-5 text-purple-500" />
                            <div>
                              <h5 className={`font-medium ${currentColors.text}`}>Group Visibility</h5>
                              <p className={`text-sm ${currentColors.textSecondary}`}>Control who can find and join this group</p>
                            </div>
                          </div>
                          <select className={`px-3 py-2 border ${currentColors.border} rounded-lg ${currentColors.cardBg} ${currentColors.text} focus:ring-2 focus:ring-blue-500`}>
                            <option value="private">Private</option>
                            <option value="invite-only">Invite Only</option>
                            <option value="public">Public</option>
                          </select>
                        </div>
                      </div>

                      <div className={`p-4 border ${currentColors.border} rounded-xl`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Users className="w-5 h-5 text-green-500" />
                            <div>
                              <h5 className={`font-medium ${currentColors.text}`}>Member Permissions</h5>
                              <p className={`text-sm ${currentColors.textSecondary}`}>What members can do in this group</p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" defaultChecked className="rounded" />
                              <span className="text-sm">Add Expenses</span>
                            </label>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" defaultChecked className="rounded" />
                              <span className="text-sm">Invite Members</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Data Management */}
                  <div className={`${currentColors.border} border-t pt-6`}>
                    <h3 className={`text-lg font-semibold ${currentColors.text} mb-4`}>Data Management</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={() => console.log('Exporting group data...')}
                        className="flex items-center justify-center space-x-3 p-4 border-2 border-blue-200 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors"
                      >
                        <Download className="w-5 h-5" />
                        <span className="font-medium">Export Group Data</span>
                      </button>
                      
                      <button
                        onClick={() => console.log('Archiving group...')}
                        className="flex items-center justify-center space-x-3 p-4 border-2 border-orange-200 text-orange-600 rounded-xl hover:bg-orange-50 transition-colors"
                      >
                        <Archive className="w-5 h-5" />
                        <span className="font-medium">Archive Group</span>
                      </button>
                    </div>
                  </div>

                  {/* Danger Zone */}
                  {group.isAdmin && (
                    <div className={`${currentColors.border} border-t pt-6`}>
                      <h3 className="text-lg font-semibold text-red-600 mb-4 flex items-center space-x-2">
                        <Trash2 className="w-5 h-5" />
                        <span>Danger Zone</span>
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="p-6 bg-red-50 border-2 border-red-200 rounded-2xl">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="text-lg font-semibold text-red-800 mb-2">Delete Group</h4>
                              <p className="text-red-600 mb-4">
                                Once you delete this group, there is no going back. This will permanently delete the group,
                                all expenses, settlements, and remove all members.
                              </p>
                              <div className="space-y-3">
                                <div className="flex items-center space-x-2 text-sm text-red-700">
                                  <span>• All expense data will be permanently lost</span>
                                </div>
                                <div className="flex items-center space-x-2 text-sm text-red-700">
                                  <span>• All members will be removed</span>
                                </div>
                                <div className="flex items-center space-x-2 text-sm text-red-700">
                                  <span>• Settlement history will be deleted</span>
                                </div>
                                <div className="flex items-center space-x-2 text-sm text-red-700">
                                  <span>• This action cannot be undone</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-6 pt-4 border-t border-red-200">
                            <div className="flex space-x-3">
                              <button
                                onClick={() => {
                                  const confirmation = window.confirm(
                                    `Are you absolutely sure you want to delete "${group.name}"?\n\nThis action cannot be undone and will permanently delete:\n• All expenses and settlements\n• All member data\n• Complete group history\n\nType "DELETE" in the next prompt to confirm.`
                                  );
                                  if (confirmation) {
                                    const typeConfirm = window.prompt('Type "DELETE" to confirm deletion:');
                                    if (typeConfirm === 'DELETE') {
                                      console.log('Deleting group:', group.id);
                                      onDeleteGroup(group.id);
                                    }
                                  }
                                }}
                                className="bg-red-600 text-white px-6 py-3 rounded-xl hover:bg-red-700 transition-colors font-semibold flex items-center space-x-2"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Delete Group Permanently</span>
                              </button>
                              
                              <div className="flex-1 text-right">
                                <p className="text-xs text-red-500 pt-3">
                                  This will delete the group for all {group.members} members
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Group Statistics */}
                  <div className={`${currentColors.border} border-t pt-6`}>
                    <h3 className={`text-lg font-semibold ${currentColors.text} mb-4`}>Group Activity Summary</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-4 rounded-xl bg-gradient-to-r from-blue-50 to-blue-100">
                        <div className="text-2xl font-bold text-blue-600">47</div>
                        <div className="text-sm text-blue-500">Total Expenses</div>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-gradient-to-r from-green-50 to-green-100">
                        <div className="text-2xl font-bold text-green-600">12</div>
                        <div className="text-sm text-green-500">Settlements</div>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-gradient-to-r from-purple-50 to-purple-100">
                        <div className="text-2xl font-bold text-purple-600">8</div>
                        <div className="text-sm text-purple-500">Days Active</div>
                      </div>
                      <div className="text-center p-4 rounded-xl bg-gradient-to-r from-orange-50 to-orange-100">
                        <div className="text-2xl font-bold text-orange-600">₹{Math.floor((group.totalExpenses || 0) / group.members)}</div>
                        <div className="text-sm text-orange-500">Avg per Member</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </>
  );
};

export default GroupSettingsModal;
