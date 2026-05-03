const Subscription = require('../models/Subscription');

const getTotalSpending = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({ userId: req.user._id, status: 'active' });
    
    let monthlyTotal = 0;
    let yearlyTotal = 0;

    subscriptions.forEach(sub => {
      if (sub.billingCycle === 'monthly') {
        monthlyTotal += sub.cost;
        yearlyTotal += sub.cost * 12;
      } else if (sub.billingCycle === 'yearly') {
        yearlyTotal += sub.cost;
        monthlyTotal += sub.cost / 12;
      }
    });

    res.json({
      monthlyTotal: monthlyTotal.toFixed(2),
      yearlyTotal: yearlyTotal.toFixed(2),
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryBreakdown = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({ userId: req.user._id, status: 'active' });
    
    const breakdown = {};

    subscriptions.forEach(sub => {
      // Normalize cost to monthly for category breakdown
      let monthlyCost = sub.cost;
      if (sub.billingCycle === 'yearly') {
        monthlyCost = sub.cost / 12;
      }

      if (breakdown[sub.category]) {
        breakdown[sub.category] += monthlyCost;
      } else {
        breakdown[sub.category] = monthlyCost;
      }
    });

    // Format for easier charting: [{ category: 'Entertainment', amount: 15.99 }, ...]
    const formattedBreakdown = Object.keys(breakdown).map(key => ({
      category: key,
      amount: breakdown[key].toFixed(2)
    }));

    res.json(formattedBreakdown);
  } catch (error) {
    next(error);
  }
};

const getUpcomingRenewals = async (req, res, next) => {
  try {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7); // Let's get within 7 days for better visibility

    const subscriptions = await Subscription.find({
      userId: req.user._id,
      status: 'active',
      renewalDate: {
        $gte: today,
        $lte: nextWeek
      }
    }).sort({ renewalDate: 1 });

    res.json(subscriptions);
  } catch (error) {
    next(error);
  }
};

const getMonthlyExpenseInINR = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({ userId: req.user._id, status: 'active' });
    
    if (!subscriptions || subscriptions.length === 0) {
      return res.json({
        totalMonthlyExpense: "₹0",
        breakdown: {
          totalMonthly: 0,
          totalYearly: 0,
          subscriptions: []
        }
      });
    }

    let totalMonthly = 0;
    let totalYearly = 0;
    const subscriptionBreakdown = [];

    subscriptions.forEach(sub => {
      let monthlyCost = 0;
      
      if (sub.billingCycle === 'monthly') {
        monthlyCost = sub.cost;
        totalYearly += sub.cost * 12;
      } else if (sub.billingCycle === 'yearly') {
        monthlyCost = sub.cost / 12;
        totalYearly += sub.cost;
      }
      
      totalMonthly += monthlyCost;

      subscriptionBreakdown.push({
        serviceName: sub.serviceName,
        category: sub.category,
        monthlyCost: parseFloat(monthlyCost.toFixed(2)),
        originalCost: sub.cost,
        billingCycle: sub.billingCycle
      });
    });

    res.json({
      totalMonthlyExpense: `₹${totalMonthly.toFixed(2)}`,
      breakdown: {
        totalMonthly: parseFloat(totalMonthly.toFixed(2)),
        totalYearly: parseFloat(totalYearly.toFixed(2)),
        subscriptions: subscriptionBreakdown
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTotalSpending,
  getCategoryBreakdown,
  getUpcomingRenewals,
  getMonthlyExpenseInINR,
};
