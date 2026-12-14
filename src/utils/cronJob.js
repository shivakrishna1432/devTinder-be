const cron = require("node-cron");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");
const { run } = require("./SesEmail");
const { connectionSummaryTemplate } = require("./emailTemplates");

cron.schedule(
  "0 9 */7 * *",
  async () => {
    try {
      const today = new Date();

      const startToday = new Date(today);
      startToday.setHours(0, 0, 0, 0);

      const startYesterday = new Date(startToday);
      startYesterday.setDate(startYesterday.getDate() - 1);

      const users = await User.find({}).select("_id firstName email");

      for (const user of users) {
        try {
          const pendingConnections = await ConnectionRequest.countDocuments({
            status: "interested",
            createdAt: {
              $gte: startYesterday,
              $lt: startToday,
            },
            receiverId: user._id,
          });

          if (pendingConnections === 0) continue;

          const template = connectionSummaryTemplate(
            user.firstName,
            pendingConnections,
          );

          await run(process.env.SES_TEST_RECIPIENT, template);

          console.log(`Email sent for user ${user._id}`);
        } catch (error) {
          console.error(`Failed for user ${user._id}:`, error.message);
        }
      }
    } catch (error) {
      console.error("Cron execution failed:", error);
    }
  },
  {
    timezone: "Asia/Kolkata",
  },
);
