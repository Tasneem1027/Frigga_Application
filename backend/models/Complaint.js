const mongoose = require('mongoose');
const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  category: { type: String, required: true, enum: ['Roads', 'Garbage', 'Water Supply', 'Drainage', 'Streetlights', 'Other'] },
  location: { type: String, required: true, trim: true, minlength: 3, maxlength: 300 },
  status: { type: String, enum: ['Reported', 'Under Inspection', 'Conservation Started', 'Resolved'], default: 'Reported' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
module.exports = mongoose.model('Complaint', complaintSchema);
