const Subscription = require('../models/Subscription');

const addSubscription = async (req, res, next) => {
  try {
    const { serviceName, category, cost, billingCycle, startDate, renewalDate } = req.body;

    const subscription = new Subscription({
      userId: req.user._id,
      serviceName,
      category,
      cost,
      billingCycle,
      startDate,
      renewalDate,
    });

    const createdSubscription = await subscription.save();
    res.status(201).json(createdSubscription);
  } catch (error) {
    next(error);
  }
};

const getSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({ userId: req.user._id });
    res.json(subscriptions);
  } catch (error) {
    next(error);
  }
};

const updateSubscription = async (req, res, next) => {
  try {
    const { serviceName, category, cost, billingCycle, startDate, renewalDate, status } = req.body;
    
    const subscription = await Subscription.findById(req.params.id);

    if (subscription) {
      if (subscription.userId.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to update this subscription');
      }

      subscription.serviceName = serviceName || subscription.serviceName;
      subscription.category = category || subscription.category;
      subscription.cost = cost || subscription.cost;
      subscription.billingCycle = billingCycle || subscription.billingCycle;
      subscription.startDate = startDate || subscription.startDate;
      subscription.renewalDate = renewalDate || subscription.renewalDate;
      subscription.status = status || subscription.status;

      const updatedSubscription = await subscription.save();
      res.json(updatedSubscription);
    } else {
      res.status(404);
      throw new Error('Subscription not found');
    }
  } catch (error) {
    next(error);
  }
};

const deleteSubscription = async (req, res, next) => {
  try {
    const subscription = await Subscription.findById(req.params.id);

    if (subscription) {
      if (subscription.userId.toString() !== req.user._id.toString()) {
        res.status(401);
        throw new Error('Not authorized to delete this subscription');
      }

      await subscription.deleteOne();
      res.json({ message: 'Subscription removed' });
    } else {
      res.status(404);
      throw new Error('Subscription not found');
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addSubscription,
  getSubscriptions,
  updateSubscription,
  deleteSubscription,
};
