// test-api.js
const fetch = require('node-fetch'); // You may need to install: npm install node-fetch

async function testAPI() {
  try {
    const response = await fetch('http://localhost:5000/api/vendor/vendors');
    const data = await response.json();
    console.log('API Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testAPI();