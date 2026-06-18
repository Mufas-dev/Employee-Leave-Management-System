const Leave = require('../models/Leave');

const calculateDays = (fromDate, toDate) => {
  const from = new Date(fromDate);
  const to = new Date(toDate);
  const diffTime = to.getTime() - from.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
};

const checkOverlap = async (employeeId, fromDate, toDate, excludeId = null) => {
  const query = {
    employee: employeeId,
    status: { $ne: 'rejected' },
    $or: [
      {
        fromDate: { $lte: new Date(toDate) },
        toDate: { $gte: new Date(fromDate) },
      },
    ],
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Leave.findOne(query);
};

module.exports = { calculateDays, checkOverlap };
