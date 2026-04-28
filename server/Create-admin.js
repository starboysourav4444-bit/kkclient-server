const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
require('dotenv').config();

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/connectpro';

console.log('🔌 Connecting to MongoDB...');

mongoose.connect(mongoURI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => {
    console.error('❌ MongoDB Error:', err);
    process.exit(1);
  });

const userSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  phone: { type: String, default: '' },
  avatar: { type: String, default: '' },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  lastLogin: { type: Date, default: null },
  isOnline: { type: Boolean, default: false },
  socketId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function createAdmin() {
  try {
    console.log('👤 Checking if admin exists...');
    
    const adminExists = await User.findOne({ email: 'admin@connectpro.com' });
    
    if (adminExists) {
      console.log('⚠️  Admin already exists');
      console.log('📧 Email: admin@connectpro.com');
      console.log('🔐 Password: Admin@123');
      mongoose.connection.close();
      process.exit(0);
    }

    console.log('🔐 Hashing password...');
    const hashedPassword = await bcryptjs.hash('Admin@123', 10);
    
    console.log('💾 Creating admin user...');
    const admin = new User({
      id: 'admin_001',
      name: 'Administrator',
      email: 'admin@connectpro.com',
      phone: '+1234567890',
      password: hashedPassword,
      isAdmin: true
    });

    await admin.save();
    
    console.log('\n✅ Admin created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email: admin@connectpro.com');
    console.log('🔐 Password: Admin@123');
    console.log('🌐 Login URL: http://localhost:3000/admin-login');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating admin:', err.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

createAdmin();