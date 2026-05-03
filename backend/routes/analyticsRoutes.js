const express = require('express');
const router = express.Router();
const {
  getTotalSpending,
  getCategoryBreakdown,
  getUpcomingRenewals,
  getMonthlyExpenseInINR,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.get('/total-spending', protect, getTotalSpending);
router.get('/category-breakdown', protect, getCategoryBreakdown);
router.get('/upcoming-renewals', protect, getUpcomingRenewals);
router.get('/monthly-expense', protect, getMonthlyExpenseInINR);

module.exports = router;
