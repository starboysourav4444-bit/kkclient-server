const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
require('dotenv').config();

const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/connectpro';

console.log('🔌 Connecting to MongoDB...');
console.log('URI:', mongoURI);

// ✅ CORRECT - Connect without options
mongoose.connect(mongoURI)
  .then(() => {
    console.log('✅ Connected to MongoDB\n');
    createUsers();
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.error('\nMake sure:');
    console.error('1. MongoDB is running (mongod)');
    console.error('2. .env file has correct MONGODB_URI\n');
    process.exit(1);
  });

const userSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  phone: String,
  avatar: String,
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  isOnline: { type: Boolean, default: false },
  socketId: String,
  lastLogin: Date,
  totalCallsReceived: { type: Number, default: 0 },
  totalCallsMade: { type: Number, default: 0 },
  totalMinutesSpent: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

async function createUsers() {
  try {
    const testUsers = [
      {
        id: 'user1',
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        phone: '+1111111111',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john'
      },
      {
        id: 'user2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        phone: '+2222222222',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane'
      },
      {
        id: 'user3',
        name: 'Mike Johnson',
        email: 'mike@example.com',
        password: 'password123',
        phone: '+3333333333',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike'
      }
    ];

    console.log('🔍 Checking existing users...\n');

    for (const user of testUsers) {
      const exists = await User.findOne({ email: user.email });
      
      if (!exists) {
        const hashedPassword = await bcryptjs.hash(user.password, 10);
        await User.create({ ...user, password: hashedPassword });
        console.log(`✅ Created: ${user.name} (${user.email})`);
      } else {
        console.log(`⚠️  Already exists: ${user.name}`);
      }
    }

    console.log('\n═══════════════════════════════════════');
    console.log('✅ TEST USERS CREATED SUCCESSFULLY!');
    console.log('═══════════════════════════════════════');
    console.log('All users have password: password123');
    console.log('═══════════════════════════════════════\n');

    mongoose.connection.close();
    process.exit(0);

  } catch (err) {
    console.error('❌ Error creating users:', err.message);
    process.exit(1);
  }
}