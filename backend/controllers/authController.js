const { validationResult } = require('express-validator');
const User = require('../models/User');
const signToken = require('../utils/token');
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt });
exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req); if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;
    if (await User.findOne({ email })) return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    const user = await User.create({ name, email, password, role: 'CITIZEN' });
    res.status(201).json({ success: true, message: 'Registration successful', token: signToken(user), user: publicUser(user) });
  } catch (error) { next(error); }
};
exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req); if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    res.json({ success: true, message: 'Login successful', token: signToken(user), user: publicUser(user) });
  } catch (error) { next(error); }
};
exports.me = async (req, res) => res.json({ success: true, user: publicUser(req.user) });
