const Leave = require('../models/Leave');
const User = require('../models/User');
const { calculateDays, checkOverlap } = require('../services/leaveService');

const applyLeave = async (req, res) => {
  try {
    const { type, fromDate, toDate, reason } = req.body;

    if (!type || !fromDate || !toDate || !reason) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const from = new Date(fromDate);
    const to = new Date(toDate);

    if (isNaN(from.getTime()) || isNaN(to.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    if (from > to) {
      return res.status(400).json({ message: 'fromDate cannot be greater than toDate' });
    }

    const days = calculateDays(from, to);
    if (days > 10) {
      return res.status(400).json({ message: `Leave cannot exceed 10 days. Requested: ${days} days` });
    }

    const overlap = await checkOverlap(req.user._id, from, to);
    if (overlap) {
      return res.status(400).json({
        message: 'You already have a leave request that overlaps with these dates',
      });
    }

    const leave = await Leave.create({
      employee: req.user._id,
      type,
      fromDate: from,
      toDate: to,
      days,
      reason,
    });

    const populated = await leave.populate('employee', 'name email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyLeaves = async (req, res) => {
  try {
    const { status, page = 1, limit = 8 } = req.query;

    const query = { employee: req.user._id };
    if (status && status !== 'all') query.status = status;

    const total = await Leave.countDocuments(query);
    const leaves = await Leave.find(query)
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      leaves,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllLeaves = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 8 } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search && search.trim()) {
      const matchingUsers = await User.find({
        name: { $regex: search.trim(), $options: 'i' },
        role: 'employee',
      }).select('_id');

      const ids = matchingUsers.map((u) => u._id);
      query.employee = { $in: ids };
    }

    const total = await Leave.countDocuments(query);
    const leaves = await Leave.find(query)
      .populate('employee', 'name email')
      .populate('reviewedBy', 'name')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      leaves,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const { status, managerComment } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({ message: `Leave has already been ${leave.status}` });
    }

    leave.status = status;
    leave.managerComment = managerComment || '';
    leave.reviewedBy = req.user._id;
    await leave.save();

    const populated = await leave.populate([
      { path: 'employee', select: 'name email' },
      { path: 'reviewedBy', select: 'name' },
    ]);

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    let baseQuery = {};

    if (req.user.role === 'employee') {
      baseQuery.employee = req.user._id;
    }

    const [total, pending, approved, rejected] = await Promise.all([
      Leave.countDocuments(baseQuery),
      Leave.countDocuments({ ...baseQuery, status: 'pending' }),
      Leave.countDocuments({ ...baseQuery, status: 'approved' }),
      Leave.countDocuments({ ...baseQuery, status: 'rejected' }),
    ]);

    res.json({ total, pending, approved, rejected });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  updateLeaveStatus,
  getDashboardStats,
};
