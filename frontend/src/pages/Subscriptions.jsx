import React, { useState, useEffect, useContext, useRef } from 'react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';
import subscriptionService from '../services/subscriptionService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { exportToCSV, exportToPDF } from '../utils/exportUtils';
import { Plus, Trash2, Edit2, Download, FileText, FileSpreadsheet } from 'lucide-react';

const Subscriptions = () => {
  const { user } = useContext(AuthContext);
  const [subscriptions, setSubscriptions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    serviceName: '',
    category: '',
    cost: '',
    billingCycle: 'monthly',
    startDate: '',
    renewalDate: ''
  });

  const fetchSubscriptions = async () => {
    try {
      const data = await subscriptionService.getSubscriptions();
      setSubscriptions(data);
    } catch (error) {
      console.error('Error fetching subscriptions', error);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  // Close export menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [exportMenuRef]);

  const handleExportCSV = () => {
    exportToCSV(subscriptions);
    setShowExportMenu(false);
    toast.success('Exported to CSV successfully!');
  };

  const handleExportPDF = () => {
    exportToPDF(subscriptions, user?.name);
    setShowExportMenu(false);
    toast.success('Exported to PDF successfully!');
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this subscription?')) {
      try {
        await subscriptionService.deleteSubscription(id);
        toast.success('Subscription deleted successfully!');
        fetchSubscriptions();
      } catch (error) {
        console.error('Error deleting subscription', error);
        toast.error('Failed to delete subscription.');
      }
    }
  };

  const handleEditClick = (sub) => {
    setEditingId(sub._id);
    setFormData({
      serviceName: sub.serviceName,
      category: sub.category,
      cost: sub.cost,
      billingCycle: sub.billingCycle,
      startDate: sub.startDate ? new Date(sub.startDate).toISOString().split('T')[0] : '',
      renewalDate: sub.renewalDate ? new Date(sub.renewalDate).toISOString().split('T')[0] : ''
    });
    setShowModal(true);
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({ serviceName: '', category: '', cost: '', billingCycle: 'monthly', startDate: '', renewalDate: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (Number(formData.cost) <= 0) {
      toast.error('Cost must be greater than 0');
      return;
    }
    if (new Date(formData.renewalDate) < new Date(formData.startDate)) {
      toast.error('Renewal date cannot be before start date');
      return;
    }

    try {
      if (editingId) {
        await subscriptionService.updateSubscription(editingId, formData);
        toast.success('Subscription updated successfully!');
      } else {
        await subscriptionService.addSubscription(formData);
        toast.success('Subscription added successfully!');
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ serviceName: '', category: '', cost: '', billingCycle: 'monthly', startDate: '', renewalDate: '' });
      fetchSubscriptions();
    } catch (error) {
      console.error('Error saving subscription', error);
      toast.error(editingId ? 'Failed to update subscription.' : 'Failed to add subscription.');
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto transition-colors duration-300">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">My Subscriptions</h1>
        <div className="flex items-center gap-3">
          
          {/* Export Dropdown */}
          <div className="relative" ref={exportMenuRef}>
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-sm"
            >
              <Download className="w-5 h-5" /> Export
            </button>
            
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-10 overflow-hidden">
                <div className="py-1">
                  <button 
                    onClick={handleExportPDF}
                    className="w-full text-left px-4 py-3 flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <FileText className="w-4 h-4 text-red-500" /> Export as PDF
                  </button>
                  <button 
                    onClick={handleExportCSV}
                    className="w-full text-left px-4 py-3 flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-500" /> Export as CSV
                  </button>
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={handleAddNew}
            className="btn-primary px-5 py-2 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add New
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="p-4 font-semibold">Service</th>
              <th className="p-4 font-semibold">Category</th>
              <th className="p-4 font-semibold">Cost</th>
              <th className="p-4 font-semibold">Cycle</th>
              <th className="p-4 font-semibold">Renewal Date</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {subscriptions.map(sub => (
              <tr key={sub._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">{sub.serviceName}</td>
                <td className="p-4 text-slate-600 dark:text-slate-400">
                  <span className="bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 px-2 py-1 rounded text-xs font-medium">{sub.category}</span>
                </td>
                <td className="p-4 font-bold text-slate-800 dark:text-slate-200">{formatCurrency(sub.cost)}</td>
                <td className="p-4 text-slate-500 dark:text-slate-400 capitalize font-medium">{sub.billingCycle}</td>
                <td className="p-4 text-slate-600 dark:text-slate-400 font-medium">{formatDate(sub.renewalDate)}</td>
                <td className="p-4 text-right flex justify-end gap-3">
                  <button onClick={() => handleEditClick(sub)} className="text-slate-400 hover:text-blue-500 transition-colors p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded shadow-sm hover:shadow dark:hover:border-blue-500"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(sub._id)} className="text-slate-400 hover:text-red-500 transition-colors p-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded shadow-sm hover:shadow dark:hover:border-red-500"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {subscriptions.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500 italic">No subscriptions found. Add one to get started!</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Subscription Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">{editingId ? 'Edit Subscription' : 'Add Subscription'}</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Service Name</label>
                <input required type="text" className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg p-2.5 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.serviceName} onChange={(e) => setFormData({...formData, serviceName: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
                <select required className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg p-2.5 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                  <option value="">Select Category</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Software">Software/SaaS</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Gaming">Gaming</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Cost</label>
                  <input required type="number" step="0.01" className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg p-2.5 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.cost} onChange={(e) => setFormData({...formData, cost: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Billing Cycle</label>
                  <select className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg p-2.5 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.billingCycle} onChange={(e) => setFormData({...formData, billingCycle: e.target.value})}>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Start Date</label>
                  <input required type="date" className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg p-2.5 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Next Renewal</label>
                  <input required type="date" className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-600 rounded-lg p-2.5 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.renewalDate} onChange={(e) => setFormData({...formData, renewalDate: e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">Cancel</button>
                <button type="submit" className="btn-primary px-6 py-2.5">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
