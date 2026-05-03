import api from './api';

const getSubscriptions = async () => {
  const response = await api.get('/subscriptions');
  return response.data;
};

const addSubscription = async (subscriptionData) => {
  const response = await api.post('/subscriptions', subscriptionData);
  return response.data;
};

const updateSubscription = async (id, subscriptionData) => {
  const response = await api.put(`/subscriptions/${id}`, subscriptionData);
  return response.data;
};

const deleteSubscription = async (id) => {
  const response = await api.delete(`/subscriptions/${id}`);
  return response.data;
};

const getTotalSpending = async () => {
  const response = await api.get('/analytics/total-spending');
  return response.data;
};

const getMonthlyExpense = async () => {
  const response = await api.get('/analytics/monthly-expense');
  return response.data;
};

const getCategoryBreakdown = async () => {
  const response = await api.get('/analytics/category-breakdown');
  return response.data;
};

const getUpcomingRenewals = async () => {
  const response = await api.get('/analytics/upcoming-renewals');
  return response.data;
};

const subscriptionService = {
  getSubscriptions,
  addSubscription,
  updateSubscription,
  deleteSubscription,
  getTotalSpending,
  getMonthlyExpense,
  getCategoryBreakdown,
  getUpcomingRenewals,
};

export default subscriptionService;
