const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const ComplaintHistory = require('../models/ComplaintHistory');
exports.createComplaint = async (req, res, next) => {
  try {
    const errors = validationResult(req); if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
    const complaint = await Complaint.create({ ...req.body, reportedBy: req.user._id });
    res.status(201).json({ success: true, message: 'Complaint submitted successfully', data: complaint });
  } catch (error) { next(error); }
};
exports.getComplaints = async (req, res, next) => {
  try {
    const filter = req.user.role === 'ADMIN' ? {} : { reportedBy: req.user._id };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      const escapedSearch = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ title: { $regex: escapedSearch, $options: 'i' } }, { location: { $regex: escapedSearch, $options: 'i' } }];
    }
    const complaints = await Complaint.find(filter).populate('reportedBy', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, count: complaints.length, data: complaints });
  } catch (error) { next(error); }
};
exports.getComplaint = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid complaint identifier' });
    const complaint = await Complaint.findById(req.params.id).populate('reportedBy', 'name email');
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    if (req.user.role !== 'ADMIN' && complaint.reportedBy._id.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can only access your own complaints' });
    const history = await ComplaintHistory.find({ complaintId: complaint._id }).populate('updatedBy', 'name').sort({ timestamp: 1 });
    res.json({ success: true, data: { ...complaint.toObject(), history } });
  } catch (error) { next(error); }
};
exports.updateComplaint = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid complaint identifier' });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    if (req.user.role !== 'ADMIN' && complaint.reportedBy.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can only edit your own complaints' });
    if (complaint.status !== 'Reported') return res.status(409).json({ success: false, message: 'Only reported complaints can be edited' });
    const { title, description, category, location } = req.body;
    Object.assign(complaint, { title, description, category, location });
    await complaint.save();
    res.json({ success: true, message: 'Complaint updated successfully', data: complaint });
  } catch (error) { next(error); }
};
exports.deleteComplaint = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid complaint identifier' });
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    if (req.user.role !== 'ADMIN' && complaint.reportedBy.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'You can only delete your own complaints' });
    if (complaint.status !== 'Reported') return res.status(409).json({ success: false, message: 'Only reported complaints can be deleted' });
    await ComplaintHistory.deleteMany({ complaintId: complaint._id }); await complaint.deleteOne();
    res.json({ success: true, message: 'Complaint deleted successfully' });
  } catch (error) { next(error); }
};
