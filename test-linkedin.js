// LinkedIn OAuth Test Script
// Run this to test your LinkedIn OAuth configuration

const axios = require('axios');
require('dotenv').config();

async function testLinkedInConfig() {
    console.log('🔍 Testing LinkedIn OAuth Configuration...\n');
    
    // Check environment variables
    const requiredVars = [
        'LINKEDIN_CLIENT_ID',
        'LINKEDIN_CLIENT_SECRET',
        'LINKEDIN_REDIRECT_URI'
    ];
    
    let configValid = true;
    
    requiredVars.forEach(varName => {
        if (!process.env[varName]) {
            console.log(`❌ Missing: ${varName}`);
            configValid = false;
        } else {
            console.log(`✅ Found: ${varName}`);
        }
    });
    
    if (!configValid) {
        console.log('\n❌ Configuration incomplete. Please update your .env file.\n');
        return;
    }
    
    console.log('\n📋 Configuration Summary:');
    console.log(`Client ID: ${process.env.LINKEDIN_CLIENT_ID}`);
    console.log(`Redirect URI: ${process.env.LINKEDIN_REDIRECT_URI}`);
    console.log('\n🔗 OAuth Flow URLs:');
    
    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?` +
        `response_type=code&` +
        `client_id=${process.env.LINKEDIN_CLIENT_ID}&` +
        `redirect_uri=${encodeURIComponent(process.env.LINKEDIN_REDIRECT_URI)}&` +
        `scope=${encodeURIComponent('openid profile email w_member_social')}&` +
        `state=test-state`;
    
    console.log(`Authorization URL: ${authUrl}`);
    console.log('\n📝 Next Steps:');
    console.log('1. Make sure your LinkedIn app has these Products enabled:');
    console.log('   - Sign In with LinkedIn using OpenID Connect');
    console.log('   - Share on LinkedIn');
    console.log('2. Ensure redirect URI matches exactly in LinkedIn app settings');
    console.log('3. Test the OAuth flow by visiting the authorization URL above');
    console.log('4. Check that your app status is "Live" not "Development"');
    
    console.log('\n🎯 Required LinkedIn App Settings:');
    console.log('• App Type: Any (recommended: Web app)');
    console.log('• Redirect URLs: http://localhost:3000/auth/linkedin/callback');
    console.log('• Scopes: openid, profile, email, w_member_social');
    console.log('• Products: Sign In with LinkedIn using OpenID Connect, Share on LinkedIn');
    console.log('• Status: Live (required for posting)');
}

// Test function for access token
async function testAccessToken(accessToken) {
    try {
        console.log('🔍 Testing Access Token...\n');
        
        const response = await axios.get('https://api.linkedin.com/v2/userinfo', {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('✅ Access token is valid!');
        console.log('User info:', response.data);
        return true;
    } catch (error) {
        console.log('❌ Access token test failed:');
        console.log('Error:', error.response?.data || error.message);
        return false;
    }
}

// Run the test
if (require.main === module) {
    testLinkedInConfig();
    
    // If access token is provided as argument, test it
    const accessToken = process.argv[2];
    if (accessToken) {
        testAccessToken(accessToken);
    }
}

module.exports = { testLinkedInConfig, testAccessToken };