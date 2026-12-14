require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');
const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is not configured');
  process.exit(1);
}

connectDB()
  .then(() => app.listen(PORT, () => console.log(`CivicTrack server running on port ${PORT}`)))
  .catch(() => process.exit(1));
