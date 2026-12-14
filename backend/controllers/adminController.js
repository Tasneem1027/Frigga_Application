const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const ComplaintHistory = require('../models/ComplaintHistory');
exports.dashboard = async (req, res, next) => {
  try {
    const [total, reported, underInspection, conservationStarted, resolved, users, recent] = await Promise.all([
      Complaint.countDocuments(), Complaint.countDocuments({ status: 'Reported' }), Complaint.countDocuments({ status: 'Under Inspection' }),
      Complaint.countDocuments({ status: 'Conservation Started' }), Complaint.countDocuments({ status: 'Resolved' }),
      User.countDocuments({ role: 'CITIZEN' }), Complaint.find().populate('reportedBy', 'name').sort({ createdAt: -1 }).limit(5)
    ]);
    res.json({ success: true, data: { total, reported, underInspection, conservationStarted, resolved, users, recent } });
  } catch (error) { next(error); }
};
exports.updateStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid complaint identifier' });
    const { status, remarks } = req.body;
    const allowed = ['Reported', 'Under Inspection', 'Conservation Started', 'Resolved'];
    if (!allowed.includes(status)) return res.status(400).json({ success: false, message: 'Invalid complaint status' });
    const complaint = await Complaint.findById(req.params.id); if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    const previousStatus = complaint.status; complaint.status = status; await complaint.save();
    await ComplaintHistory.create({ complaintId: complaint._id, previousStatus, newStatus: status, updatedBy: req.user._id, remarks: remarks || '' });
    res.json({ success: true, message: 'Complaint status updated', data: complaint });
  } catch (error) { next(error); }
};
exports.users = async (req, res, next) => {
  try { const users = await User.find().select('-password').sort({ createdAt: -1 }); res.json({ success: true, count: users.length, data: users }); }
  catch (error) { next(error); }
};
