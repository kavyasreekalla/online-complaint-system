const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { getLeastBusyAgent } = require('../utils/agentAssignment');

const allowedStatuses = ['pending', 'in-progress', 'resolved'];
const allowedTransitions = {
  pending: ['in-progress', 'resolved'],
  'in-progress': ['resolved'],
  resolved: []
};

const populateComplaint = (query) =>
  query.populate('createdBy', 'name email role').populate('assignedAgent', 'name email role');

const createComplaint = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description, and category are required' });
    }

    const assignedAgent = await getLeastBusyAgent();
    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority: priority || 'medium',
      createdBy: req.user.id,
      assignedAgent: assignedAgent ? assignedAgent._id : null
    });

    if (assignedAgent) {
      await Notification.create({
        user: assignedAgent._id,
        message: `New complaint assigned: ${complaint.title}`
      });
    }

    const populatedComplaint = await populateComplaint(Complaint.findById(complaint._id));
    res.status(201).json(populatedComplaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create complaint', error: error.message });
  }
};

const getComplaints = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'citizen') {
      filter.createdBy = req.user.id;
    }

    if (req.user.role === 'agent') {
      filter.assignedAgent = req.user.id;
    }

    const complaints = await populateComplaint(Complaint.find(filter).sort({ createdAt: -1 }));
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaints', error: error.message });
  }
};

const getComplaintById = async (req, res) => {
  try {
    const complaint = await populateComplaint(Complaint.findById(req.params.id));

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const isOwner = String(complaint.createdBy?._id) === String(req.user.id);
    const isAssignedAgent = String(complaint.assignedAgent?._id) === String(req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAssignedAgent && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch complaint', error: error.message });
  }
};

const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const isAssignedAgent = String(complaint.assignedAgent) === String(req.user.id);
    const isAdmin = req.user.role === 'admin';

    if (!isAssignedAgent && !isAdmin) {
      return res.status(403).json({ message: 'Only assigned agents or admins can update complaint status' });
    }

    const previousStatus = complaint.status;

    if (previousStatus === status) {
      const sameStatusComplaint = await populateComplaint(Complaint.findById(complaint._id));
      return res.json(sameStatusComplaint);
    }

    if (!allowedTransitions[previousStatus]?.includes(status)) {
      return res.status(400).json({
        message: `Invalid status transition from ${previousStatus} to ${status}`
      });
    }

    complaint.status = status;
    await complaint.save();

    if (previousStatus !== status) {
      await Notification.create({
        user: complaint.createdBy,
        message: `Your complaint "${complaint.title}" changed from ${previousStatus} to ${status}.`
      });
    }

    const updatedComplaint = await populateComplaint(Complaint.findById(complaint._id));
    res.json(updatedComplaint);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update complaint', error: error.message });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus
};
