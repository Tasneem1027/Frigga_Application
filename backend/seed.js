require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
(async () => {
  await connectDB();
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured before seeding');
  let admin = await User.findOne({ email }).select('+password');
  if (!admin) {
    admin = await User.create({ name: process.env.ADMIN_NAME || 'System Administrator', email, password, role: 'ADMIN' });
    console.log(`Created admin ${email}`);
  } else { console.log(`Admin already exists: ${email}`); }
  process.exit(0);
})().catch((error) => { console.error(error); process.exit(1); });
