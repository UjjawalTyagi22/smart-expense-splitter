import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  UserPlus, 
  Mail, 
  Phone, 
  Link2, 
  Copy, 
  Send,
  Plus,
  Trash2,
  Check
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const InviteMembersModal = ({ isOpen, onClose, group, onInviteMembers }) => {
  const { currentColors } = useTheme();
  const [inviteMethod, setInviteMethod] = useState('email');
  const [invites, setInvites] = useState([{ email: '', phone: '', name: '' }]);
  const [linkCopied, setLinkCopied] = useState(false);
  const [personalMessage, setPersonalMessage] = useState('');

  // Generate shareable invite link
  const inviteLink = `https://hisaab.app/invite/${group?.id || 'demo'}?token=abc123`;

  const handleAddInvite = () => {
    setInvites([...invites, { email: '', phone: '', name: '' }]);
  };

  const handleRemoveInvite = (index) => {
    if (invites.length > 1) {
      setInvites(invites.filter((_, i) => i !== index));
    }
  };

  const handleInviteChange = (index, field, value) => {
    const updatedInvites = invites.map((invite, i) => 
      i === index ? { ...invite, [field]: value } : invite
    );
    setInvites(updatedInvites);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleSendInvites = () => {
    const validInvites = invites.filter(invite => {
      if (inviteMethod === 'email') return invite.email && invite.name;
      if (inviteMethod === 'phone') return invite.phone && invite.name;
      return false;
    });

    if (validInvites.length > 0) {
      onInviteMembers({
        groupId: group?.id,
        invites: validInvites,
        method: inviteMethod,
        message: personalMessage,
        inviteLink
      });
      
      // Reset form
      setInvites([{ email: '', phone: '', name: '' }]);
      setPersonalMessage('');
      onClose();
    }
  };

  if (!isOpen || !group) return null;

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
          className={`relative ${currentColors.cardBg} rounded-3xl shadow-2xl border ${currentColors.border} w-full max-w-3xl max-h-[90vh] overflow-hidden`}
        >
          {/* Header */}
          <div className={`p-8 border-b ${currentColors.borderLight} bg-gradient-to-r from-green-500/5 to-blue-500/5`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${group.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                  <UserPlus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${currentColors.text}`}>Invite Members</h2>
                  <p className={`${currentColors.textSecondary} text-sm`}>Add people to "{group.name}"</p>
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

          <div className="p-8 max-h-[60vh] overflow-y-auto">
            {/* Invite Method Selection */}
            <div className="mb-8">
              <label className={`block text-sm font-semibold ${currentColors.text} mb-4`}>
                How would you like to invite members?
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { id: 'email', label: 'Email Invitation', icon: Mail, desc: 'Send personalized email invites' },
                  { id: 'phone', label: 'SMS Invitation', icon: Phone, desc: 'Send SMS invites via WhatsApp' },
                  { id: 'link', label: 'Shareable Link', icon: Link2, desc: 'Generate a shareable join link' }
                ].map((method) => (
                  <motion.label
                    key={method.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="inviteMethod"
                      value={method.id}
                      checked={inviteMethod === method.id}
                      onChange={(e) => setInviteMethod(e.target.value)}
                      className="sr-only"
                    />
                    <div className={`p-6 rounded-2xl border-2 transition-all duration-200 ${
                      inviteMethod === method.id 
                        ? `border-blue-400 bg-blue-50 ${currentColors.text}` 
                        : `border-gray-200 ${currentColors.cardBg} ${currentColors.text} hover:border-gray-300`
                    }`}>
                      <div className="flex items-center space-x-3 mb-2">
                        <method.icon className={`w-5 h-5 ${inviteMethod === method.id ? 'text-blue-500' : 'text-gray-400'}`} />
                        <span className="font-semibold">{method.label}</span>
                      </div>
                      <p className={`text-xs ${currentColors.textSecondary}`}>{method.desc}</p>
                    </div>
                  </motion.label>
                ))}
              </div>
            </div>

            {/* Invite Forms */}
            {inviteMethod === 'link' ? (
              /* Shareable Link Section */
              <div className="space-y-6">
                <div>
                  <label className={`block text-sm font-semibold ${currentColors.text} mb-3`}>
                    Shareable Invite Link
                  </label>
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={inviteLink}
                      readOnly
                      className={`flex-1 px-4 py-4 ${currentColors.cardBg} border-2 ${currentColors.border} rounded-2xl ${currentColors.text} bg-gray-50 font-mono text-sm`}
                    />
                    <motion.button
                      onClick={handleCopyLink}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`px-6 py-4 ${linkCopied ? 'bg-green-500' : 'bg-blue-500'} text-white rounded-2xl font-semibold transition-all duration-200 flex items-center space-x-2`}
                    >
                      {linkCopied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                      <span>{linkCopied ? 'Copied!' : 'Copy'}</span>
                    </motion.button>
                  </div>
                </div>
                
                <div className={`p-6 rounded-2xl border-2 border-dashed ${currentColors.border} bg-blue-50/50`}>
                  <div className="flex items-start space-x-3">
                    <Link2 className="w-5 h-5 text-blue-500 mt-1" />
                    <div>
                      <p className={`font-semibold ${currentColors.text} mb-1`}>How it works:</p>
                      <ul className={`text-sm ${currentColors.textSecondary} space-y-1`}>
                        <li>• Share this link with people you want to invite</li>
                        <li>• They'll be able to join "{group.name}" directly</li>
                        <li>• No sign-up required, just click and join!</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Email/Phone Invite Forms */
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <label className={`text-sm font-semibold ${currentColors.text}`}>
                    Add People to Invite
                  </label>
                  <motion.button
                    onClick={handleAddInvite}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Another</span>
                  </motion.button>
                </div>

                <div className="space-y-4">
                  {invites.map((invite, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-6 rounded-2xl border ${currentColors.border} ${currentColors.cardBg}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className={`font-semibold ${currentColors.text}`}>Person {index + 1}</span>
                        {invites.length > 1 && (
                          <button
                            onClick={() => handleRemoveInvite(index)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className={`block text-xs font-medium ${currentColors.textSecondary} mb-2`}>
                            Full Name *
                          </label>
                          <input
                            type="text"
                            value={invite.name}
                            onChange={(e) => handleInviteChange(index, 'name', e.target.value)}
                            placeholder="Enter full name"
                            className={`w-full px-4 py-3 ${currentColors.cardBg} border-2 ${currentColors.border} rounded-xl ${currentColors.text} placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition-all duration-200`}
                          />
                        </div>
                        
                        <div>
                          <label className={`block text-xs font-medium ${currentColors.textSecondary} mb-2`}>
                            {inviteMethod === 'email' ? 'Email Address *' : 'Phone Number *'}
                          </label>
                          <input
                            type={inviteMethod === 'email' ? 'email' : 'tel'}
                            value={inviteMethod === 'email' ? invite.email : invite.phone}
                            onChange={(e) => handleInviteChange(index, inviteMethod === 'email' ? 'email' : 'phone', e.target.value)}
                            placeholder={inviteMethod === 'email' ? 'Enter email address' : 'Enter phone number'}
                            className={`w-full px-4 py-3 ${currentColors.cardBg} border-2 ${currentColors.border} rounded-xl ${currentColors.text} placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition-all duration-200`}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Personal Message */}
                <div>
                  <label className={`block text-sm font-semibold ${currentColors.text} mb-3`}>
                    Personal Message (Optional)
                  </label>
                  <textarea
                    value={personalMessage}
                    onChange={(e) => setPersonalMessage(e.target.value)}
                    placeholder={`Hi! I've added you to our "${group.name}" group on Hisaab. Join us to start splitting expenses easily!`}
                    rows={3}
                    className={`w-full px-4 py-4 ${currentColors.cardBg} border-2 ${currentColors.border} rounded-2xl ${currentColors.text} placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 transition-all duration-200 resize-none`}
                  />
                </div>
              </div>
            )}
          </div>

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
              
              {inviteMethod !== 'link' && (
                <motion.button
                  onClick={handleSendInvites}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
                >
                  <Send className="w-5 h-5" />
                  <span>Send Invites ({invites.filter(inv => inv.name && (inv.email || inv.phone)).length})</span>
                </motion.button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default InviteMembersModal;
