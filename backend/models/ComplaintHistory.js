const mongoose = require('mongoose');
const historySchema = new mongoose.Schema({
  complaintId: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true },
  previousStatus: { type: String, required: true },
  newStatus: { type: String, required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  remarks: { type: String, trim: true, maxlength: 500, default: '' },
  timestamp: { type: Date, default: Date.now }
});
module.exports = mongoose.model('ComplaintHistory', historySchema);
