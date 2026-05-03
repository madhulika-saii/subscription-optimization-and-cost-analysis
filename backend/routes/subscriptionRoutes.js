const express = require('express');
const router = express.Router();
const {
  addSubscription,
  getSubscriptions,
  updateSubscription,
  deleteSubscription,
} = require('../controllers/subscriptionController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, addSubscription)
  .get(protect, getSubscriptions);

router.route('/:id')
  .put(protect, updateSubscription)
  .delete(protect, deleteSubscription);

module.exports = router;
