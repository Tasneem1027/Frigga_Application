const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['CITIZEN', 'ADMIN'], default: 'CITIZEN' }
}, { timestamps: true });
userSchema.pre('save', async function () { if (!this.isModified('password')) return; this.password = await bcrypt.hash(this.password, 12); });
userSchema.methods.comparePassword = function (candidate) { return bcrypt.compare(candidate, this.password); };
userSchema.set('toJSON', {
  transform: (document, result) => {
    delete result.password;
    delete result.__v;
    return result;
  }
});
module.exports = mongoose.model('User', userSchema);
