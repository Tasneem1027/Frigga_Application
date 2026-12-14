const jwt = require('jsonwebtoken');
const User = require('../models/User');
const protect = async (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) return res.status(500).json({ success: false, message: 'Server authentication configuration is missing' });
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Authentication required' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User no longer exists' });
    req.user = user; next();
  } catch (error) { return res.status(401).json({ success: false, message: 'Invalid or expired token' }); }
};
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ success: false, message: 'You are not authorized to perform this action' });
  next();
};
module.exports = { protect, authorize };
