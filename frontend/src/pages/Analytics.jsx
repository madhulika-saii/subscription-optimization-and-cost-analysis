import React, { useState, useEffect, useContext } from 'react';
import subscriptionService from '../services/subscriptionService';
import { ThemeContext } from '../context/ThemeContext';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { formatCurrency } from '../utils/formatters';
import { PieChart, TrendingUp } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const Analytics = () => {
  const { isDark } = useContext(ThemeContext);
  const [categoryData, setCategoryData] = useState([]);
  const [spending, setSpending] = useState({ monthlyTotal: 0, yearlyTotal: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [catData, spendData] = await Promise.all([
          subscriptionService.getCategoryBreakdown(),
          subscriptionService.getTotalSpending()
        ]);
        setCategoryData(catData);
        setSpending(spendData);
      } catch (error) {
        console.error("Error fetching analytics", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-400">Loading analytics...</div>;

  const doughnutData = {
    labels: categoryData.map(d => d.category),
    datasets: [
      {
        data: categoryData.map(d => d.amount),
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)', // blue
          'rgba(16, 185, 129, 0.8)', // emerald
          'rgba(139, 92, 246, 0.8)', // purple
          'rgba(245, 158, 11, 0.8)', // amber
          'rgba(239, 68, 68, 0.8)',  // red
        ],
        borderColor: isDark ? 'rgba(30, 41, 59, 1)' : 'rgba(255, 255, 255, 1)',
        borderWidth: 2,
      },
    ],
  };

  const barData = {
    labels: ['Monthly Spending', 'Yearly Projection (Scaled)'],
    datasets: [
      {
        label: 'Spending',
        data: [spending.monthlyTotal, spending.yearlyTotal / 12], // scaled for visual comparison
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        borderRadius: 6,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: isDark ? '#cbd5e1' : '#475569' } 
      }
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto transition-colors duration-300">
      <h1 className="text-3xl font-bold mb-8 text-slate-800 dark:text-slate-100 flex items-center gap-3">
        <PieChart className="w-8 h-8 text-blue-500" /> Analytics & Insights
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel p-6 h-96 flex flex-col">
          <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100">Spending by Category</h2>
          <div className="flex-grow relative">
             <Doughnut data={doughnutData} options={chartOptions} />
          </div>
        </div>

        <div className="glass-panel p-6 h-96 flex flex-col">
          <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100 flex items-center gap-2">
             <TrendingUp className="w-5 h-5 text-purple-500" /> Spending Overview
          </h2>
          <div className="flex-grow relative">
             <Bar 
               data={barData} 
               options={{
                 ...chartOptions,
                 scales: {
                   y: { ticks: { color: isDark ? '#94a3b8' : '#64748b' }, grid: { color: isDark ? '#334155' : '#f1f5f9' } },
                   x: { ticks: { color: isDark ? '#94a3b8' : '#64748b' }, grid: { display: false } }
                 }
               }} 
             />
          </div>
        </div>
      </div>
      
      {/* Smart Insights Section */}
      <div className="mt-8 glass-panel p-6 border-l-4 border-l-purple-500 dark:border-l-purple-500">
        <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100">Smart Insights</h2>
        <div className="space-y-3">
          {categoryData.length > 0 && (() => {
             const highestCat = [...categoryData].sort((a,b) => b.amount - a.amount)[0];
             return (
               <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-lg border border-slate-200 dark:border-slate-700">
                 <p className="text-slate-700 dark:text-slate-300">
                   Your highest spending category is <span className="font-bold text-blue-600 dark:text-blue-400">{highestCat.category}</span> at <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(highestCat.amount)}</span> per month. Consider reviewing these subscriptions to see if you can downgrade or cancel unused ones.
                 </p>
               </div>
             );
          })()}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
