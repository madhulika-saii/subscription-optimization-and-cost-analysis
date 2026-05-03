import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import subscriptionService from '../services/subscriptionService';
import { formatCurrency, calculateDaysUntil } from '../utils/formatters';
import { DollarSign, AlertCircle, Calendar, Target } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [spending, setSpending] = useState({ 
    totalMonthlyExpense: "₹0.00", 
    breakdown: { totalMonthly: 0, totalYearly: 0, subscriptions: [] } 
  });
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [expenseData, upcomingData] = await Promise.all([
          subscriptionService.getMonthlyExpense(),
          subscriptionService.getUpcomingRenewals(),
        ]);
        setSpending(expenseData);
        setUpcoming(upcomingData);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-400">Loading dashboard...</div>;
  }

  const urgentRenewals = upcoming.filter(sub => calculateDaysUntil(sub.renewalDate) <= 3);

  const budget = user?.monthlyBudget || 0;
  const currentSpending = spending.breakdown.totalMonthly || 0;
  const budgetPercent = budget > 0 ? Math.min((currentSpending / budget) * 100, 100) : 0;
  const isOverBudget = budget > 0 && currentSpending > budget;
  const isNearBudget = budget > 0 && budgetPercent >= 80 && budgetPercent < 100;

  let progressColor = 'bg-blue-500';
  if (isOverBudget) progressColor = 'bg-red-500';
  else if (isNearBudget) progressColor = 'bg-amber-500';

  return (
    <div className="p-8 max-w-7xl mx-auto transition-colors duration-300">
      <h1 className="text-3xl font-bold mb-8 text-slate-800 dark:text-slate-100">Dashboard</h1>
      
      {/* Alert Banner for Urgent Renewals */}
      {urgentRenewals.length > 0 && (
        <div className="mb-8 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm flex items-start gap-4 transition-all">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-red-800 dark:text-red-400 font-bold text-lg">Action Required: Upcoming Renewals</h3>
            <p className="text-red-700 dark:text-red-300 mt-1">
              You have <span className="font-bold">{urgentRenewals.length}</span> subscription{urgentRenewals.length > 1 ? 's' : ''} renewing in the next 3 days.
            </p>
          </div>
        </div>
      )}
      
      {/* Budget Progress */}
      {budget > 0 ? (
        <div className="glass-panel p-6 mb-8">
          <div className="flex justify-between items-end mb-2">
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-500" /> Monthly Budget
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                {formatCurrency(currentSpending)} of {formatCurrency(budget)} used
              </p>
            </div>
            <div className="text-right">
              <span className={`font-bold text-lg ${isOverBudget ? 'text-red-600' : isNearBudget ? 'text-amber-600' : 'text-blue-600'}`}>
                {budgetPercent.toFixed(1)}%
              </span>
            </div>
          </div>
          
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-4 mb-2 overflow-hidden shadow-inner">
            <div className={`h-4 rounded-full transition-all duration-1000 ${progressColor}`} style={{ width: `${budgetPercent}%` }}></div>
          </div>

          {isOverBudget && (
            <p className="text-red-600 text-sm font-semibold flex items-center gap-1 mt-2">
              <AlertCircle className="w-4 h-4" /> You have exceeded your monthly budget by {formatCurrency(currentSpending - budget)}.
            </p>
          )}
          {isNearBudget && !isOverBudget && (
            <p className="text-amber-600 dark:text-amber-500 text-sm font-semibold flex items-center gap-1 mt-2">
              <AlertCircle className="w-4 h-4" /> You are approaching your monthly budget limit.
            </p>
          )}
        </div>
      ) : (
        <div className="glass-panel p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-blue-800 dark:text-blue-300">Set a Monthly Budget</h2>
            <p className="text-blue-600 dark:text-blue-400 text-sm mt-1">Track your spending more effectively by setting a monthly budget limit.</p>
          </div>
          <Link to="/profile" className="btn-primary px-4 py-2 text-sm shadow-sm">Set Budget</Link>
        </div>
      )}
      
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="glass-panel p-6 flex items-center">
          <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-xl text-blue-500 mr-6 shadow-inner">
            <DollarSign className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold uppercase tracking-wider">Monthly Spending</p>
            <p className="text-3xl font-bold text-slate-800 dark:text-slate-100 mt-1">{spending.totalMonthlyExpense}</p>
          </div>
        </div>
        <div className="glass-panel p-6 flex items-center">
          <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-xl text-purple-500 mr-6 shadow-inner">
            <Calendar className="w-8 h-8" />
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold uppercase tracking-wider">Yearly Projection</p>
            <p className="text-3xl font-bold text-slate-800 dark:text-slate-100 mt-1">{formatCurrency(spending.breakdown.totalYearly)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Renewals */}
        <div className="glass-panel p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <AlertCircle className="w-5 h-5 text-amber-500" /> Upcoming Renewals (7 Days)
          </h2>
          
          {upcoming.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400 italic">No upcoming renewals in the next 7 days.</p>
          ) : (
            <div className="space-y-4">
              {upcoming.map(sub => {
                const daysLeft = calculateDaysUntil(sub.renewalDate);
                const isUrgent = daysLeft <= 3;
                return (
                  <div key={sub._id} className={`flex justify-between items-center p-4 rounded-lg border shadow-sm hover:shadow-md transition-shadow ${isUrgent ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/50' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                    <div>
                      <h3 className={`font-semibold text-lg ${isUrgent ? 'text-red-900 dark:text-red-400' : 'text-slate-800 dark:text-slate-200'}`}>{sub.serviceName}</h3>
                      <p className={`text-sm font-medium ${isUrgent ? 'text-red-700 dark:text-red-300' : 'text-slate-500 dark:text-slate-400'}`}>{sub.category} • Renewing in <span className={`font-bold ${isUrgent ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-500'}`}>{daysLeft}</span> {daysLeft === 1 ? 'day' : 'days'}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold text-lg ${isUrgent ? 'text-red-900 dark:text-red-400' : 'text-slate-800 dark:text-slate-200'}`}>{formatCurrency(sub.cost)}</p>
                      <p className={`text-xs uppercase tracking-wide font-semibold ${isUrgent ? 'text-red-600 dark:text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>{sub.billingCycle}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Per-Subscription Monthly Cost */}
        <div className="glass-panel p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-800 dark:text-slate-100">
            <DollarSign className="w-5 h-5 text-blue-500" /> Monthly Breakdown
          </h2>
          
          {spending.breakdown.subscriptions.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400 italic">No active subscriptions.</p>
          ) : (
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              {spending.breakdown.subscriptions.map((sub, idx) => (
                <div key={idx} className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm">
                  <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200 text-lg">{sub.serviceName}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Original: {formatCurrency(sub.originalCost)} /{sub.billingCycle === 'monthly' ? 'mo' : 'yr'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800 dark:text-slate-200 text-lg">{formatCurrency(sub.monthlyCost)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-semibold">Per Month</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
