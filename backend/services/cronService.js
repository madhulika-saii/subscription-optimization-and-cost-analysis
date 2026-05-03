const cron = require('node-cron');
const Subscription = require('../models/Subscription');
const Notification = require('../models/Notification');
const User = require('../models/User');
const sendEmail = require('./emailService');

const startCronJobs = () => {
  // Run daily at 00:00 (Midnight)
  cron.schedule('0 0 * * *', async () => {
    console.log('Running daily cron job for upcoming renewals...');
    
    try {
      const today = new Date();
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(today.getDate() + 3);

      // Find active subscriptions renewing within the next 3 days
      const upcomingSubscriptions = await Subscription.find({
        status: 'active',
        renewalDate: {
          $gte: today,
          $lte: threeDaysFromNow,
        },
      });

      for (let sub of upcomingSubscriptions) {
        const user = await User.findById(sub.userId);
        
        if (user) {
          const message = `Your ${sub.serviceName} subscription is renewing on ${sub.renewalDate.toDateString()} for ₹${sub.cost}.`;
          
          // 1. Create In-App Notification
          await Notification.create({
            userId: user._id,
            message: message,
          });

          // 2. Send Email Notification (Optional/Configured in env)
          if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
             await sendEmail({
               email: user.email,
               subject: 'Upcoming Subscription Renewal',
               message: message,
             });
          }

          // 3. Update renewal date to next cycle if it's past
          // (Basic implementation: ideally we'd update this after successful payment/renewal)
        }
      }
      
      console.log(`Cron job completed. Checked ${upcomingSubscriptions.length} upcoming renewals.`);
    } catch (error) {
      console.error('Error in cron job:', error);
    }
  });
};

module.exports = startCronJobs;
