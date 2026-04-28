const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function testAPI() {
  try {
    console.log('🧪 Testing Registration API...\n');

    // Test Registration
    const registerResponse = await axios.post(`${API_URL}/register`, {
      id: 'testuser1',
      name: 'Test User',
      email: 'testuser1@example.com',
      phone: '+1234567890',
      password: 'test123456',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=testuser'
    });

    console.log('✅ Registration successful!');
    console.log('Response:', registerResponse.data);
    console.log('\n');

    // Test Login
    console.log('🧪 Testing Login API...\n');
    
    const loginResponse = await axios.post(`${API_URL}/login`, {
      email: 'testuser1@example.com',
      password: 'test123456'
    });

    console.log('✅ Login successful!');
    console.log('Token:', loginResponse.data.token);
    console.log('User:', loginResponse.data.user);

  } catch (err) {
    console.error('❌ Error:', err.response?.data || err.message);
  }
}

testAPI();