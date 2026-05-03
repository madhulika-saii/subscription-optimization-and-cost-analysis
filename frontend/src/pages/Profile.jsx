import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Shield, Bell, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  
  // Local state for future editability
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    monthlyBudget: user?.monthlyBudget || 0,
    notifications: true
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({
        name: formData.name,
        monthlyBudget: formData.monthlyBudget === '' ? 0 : formData.monthlyBudget
      });
      toast.success('Profile preferences updated successfully!');
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
      toast.error('Failed to update profile: ' + errorMsg);
      console.error(error);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto transition-colors duration-300">
      <h1 className="text-3xl font-bold mb-8 text-slate-800 dark:text-slate-100 flex items-center gap-3">
        <User className="w-8 h-8 text-blue-500" /> My Profile
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Sidebar - Profile Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-panel p-6 bg-white dark:bg-slate-800 text-center rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white dark:border-slate-800 shadow-md">
              <span className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{user?.name || 'User'}</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{user?.email || 'user@example.com'}</p>
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-semibold border border-emerald-200 dark:border-emerald-800/50">
                <Shield className="w-3.5 h-3.5" /> Active Account
              </span>
            </div>
          </div>
        </div>

        {/* Right Content - Settings Form */}
        <div className="md:col-span-2">
          <div className="glass-panel p-8 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-bold mb-6 text-slate-800 dark:text-slate-100">Account Settings</h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Name Field */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                  </div>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="pl-10 w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg p-3 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow" 
                  />
                </div>
              </div>

              {/* Email Field (Disabled) */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                  </div>
                  <input 
                    type="email" 
                    value={formData.email}
                    disabled
                    className="pl-10 w-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-slate-500 dark:text-slate-400 cursor-not-allowed" 
                  />
                </div>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Email address cannot be changed currently.</p>
              </div>

              {/* Monthly Budget Field */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Monthly Budget (₹)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-slate-400 dark:text-slate-500 font-bold">₹</span>
                  </div>
                  <input 
                    type="number" 
                    min="0"
                    step="100"
                    value={formData.monthlyBudget}
                    onChange={(e) => setFormData({...formData, monthlyBudget: e.target.value === '' ? '' : Number(e.target.value)})}
                    className="pl-10 w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg p-3 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-shadow" 
                  />
                </div>
              </div>

              {/* Notifications Toggle */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-700">
                <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
                  <Bell className="w-4 h-4" /> Preferences
                </h4>
                <label className="flex items-center cursor-pointer">
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      className="sr-only" 
                      checked={formData.notifications}
                      onChange={() => setFormData({...formData, notifications: !formData.notifications})}
                    />
                    <div className={`block w-14 h-8 rounded-full transition-colors ${formData.notifications ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
                    <div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${formData.notifications ? 'transform translate-x-6' : ''}`}></div>
                  </div>
                  <div className="ml-4">
                    <p className="text-slate-800 dark:text-slate-200 font-medium">Email Reminders</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Receive an email 3 days before a subscription renews.</p>
                  </div>
                </label>
              </div>

              {/* Submit Button */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                <button type="submit" className="btn-primary px-6 py-2.5 shadow-md hover:shadow-lg transition-all">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Profile;
