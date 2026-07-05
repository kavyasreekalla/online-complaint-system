const Complaint = require('../models/Complaint');
const User = require('../models/User');

const getLeastBusyAgent = async () => {
  const agents = await User.find({ role: 'agent' }).sort({ createdAt: 1 }).select('_id name email');

  if (!agents.length) {
    return null;
  }

  const openCounts = await Complaint.aggregate([
    {
      $match: {
        status: { $in: ['pending', 'in-progress'] },
        assignedAgent: { $ne: null }
      }
    },
    {
      $group: {
        _id: '$assignedAgent',
        openCount: { $sum: 1 }
      }
    }
  ]);

  const countMap = new Map(openCounts.map((item) => [String(item._id), item.openCount]));

  return agents.reduce((leastBusy, agent) => {
    const currentCount = countMap.get(String(agent._id)) || 0;
    if (!leastBusy) {
      return { agent, count: currentCount };
    }

    if (currentCount < leastBusy.count) {
      return { agent, count: currentCount };
    }

    return leastBusy;
  }, null)?.agent || null;
};

module.exports = { getLeastBusyAgent };
