// Run: node createAdmin.js
// Yeh script ek admin account create karta hai

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function createAdmin() {
  await mongoose.connect(process.env.MONGODB_URI);

  const existing = await User.findOne({ email: 'admin@gameverse.com' });
  if (existing) {
    console.log('✅ Admin already exists:', existing.email);
    process.exit(0);
  }

  const admin = await User.create({
    username: 'admin',
    email: 'admin@gameverse.com',
    password: 'Admin@123',
    role: 'admin'
  });

  console.log('✅ Admin created!');
  console.log('   Email   : admin@gameverse.com');
  console.log('   Password: Admin@123');
  console.log('   Role    :', admin.role);
  process.exit(0);
}

createAdmin().catch(err => { console.error(err); process.exit(1); });
