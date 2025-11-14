// Test N8N Integration
// Run: node test-n8n.js

const axios = require('axios');

async function testN8NIntegration() {
  console.log('🧪 Testing N8N Integration...\n');

  const testPayload = {
    userId: 'test-user-123',
    accessToken: 'test-access-token',
    userEmail: 'test@example.com',
    userName: 'Test User',
    prompt: 'Generate me a post about AI trends in finance',
    phoneNumber: '+1234567890',
    whatsappNotify: true,
    action: 'generate_and_post'
  };

  console.log('📤 Sending test payload to N8N webhook:');
  console.log(JSON.stringify(testPayload, null, 2));
  console.log('\n');

  try {
    const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || 'https://your-n8n-instance.com/webhook/linkedin-poster-webhook';
    
    console.log(`🌐 Webhook URL: ${N8N_WEBHOOK_URL}\n`);

    const response = await axios.post(N8N_WEBHOOK_URL, testPayload, {
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ N8N Response:');
    console.log('Status:', response.status);
    console.log('Data:', JSON.stringify(response.data, null, 2));

    if (response.data.success) {
      console.log('\n🎉 Test successful!');
      console.log('📝 Generated Content:', response.data.content?.substring(0, 100) + '...');
      console.log('🔗 Post URL:', response.data.postUrl);
      console.log('🖼️  Image URL:', response.data.imageUrl || 'No image generated');
    } else {
      console.log('\n❌ Test failed:');
      console.log('Error:', response.data.error);
    }

  } catch (error) {
    console.log('❌ N8N Integration Error:');
    
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Data:', error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      console.log('Connection refused - N8N server is not running or URL is incorrect');
    } else if (error.code === 'ECONNABORTED') {
      console.log('Request timeout - N8N workflow is taking too long');
    } else {
      console.log('Error:', error.message);
    }
    
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check if N8N server is running');
    console.log('2. Verify webhook URL is correct');
    console.log('3. Ensure N8N workflow is active');
    console.log('4. Check N8N workflow logs for errors');
  }
}

// Test WhatsApp notification endpoint
async function testWhatsAppEndpoint() {
  console.log('\n📱 Testing WhatsApp Notification Endpoint...\n');

  const testNotification = {
    phoneNumber: '+1234567890',
    content: 'Test post content from N8N workflow...',
    postUrl: 'https://linkedin.com/feed/update/test123',
    imageUrl: 'https://example.com/test-image.jpg',
    success: true
  };

  try {
    const APP_SERVER_URL = 'http://localhost:3000';
    
    const response = await axios.post(`${APP_SERVER_URL}/api/webhook/whatsapp-notify`, testNotification, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ WhatsApp Endpoint Response:');
    console.log('Status:', response.status);
    console.log('Data:', response.data);

  } catch (error) {
    console.log('❌ WhatsApp Endpoint Error:');
    console.log(error.response?.data || error.message);
  }
}

// Main test function
async function runTests() {
  console.log('🚀 LinkedIn Poster N8N Integration Tests\n');
  console.log('=' .repeat(50));
  
  await testN8NIntegration();
  
  console.log('\n' + '='.repeat(50));
  
  await testWhatsAppEndpoint();
  
  console.log('\n✨ Test completed!');
}

// Run tests
runTests().catch(console.error);