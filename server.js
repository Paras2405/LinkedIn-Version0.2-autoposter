const express = require('express');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const OAuth2Strategy = require('passport-oauth2');
const axios = require('axios');
const twilio = require('twilio');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to true in production with HTTPS
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Twilio client
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// In-memory storage (use database in production)
const users = new Map();
const postQueue = new Map();

// Custom LinkedIn OAuth2 Strategy using current API endpoints
passport.use('linkedin', new OAuth2Strategy({
  authorizationURL: 'https://www.linkedin.com/oauth/v2/authorization',
  tokenURL: 'https://www.linkedin.com/oauth/v2/accessToken',
  clientID: process.env.LINKEDIN_CLIENT_ID,
  clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
  callbackURL: process.env.LINKEDIN_REDIRECT_URI,
  scope: 'openid profile email w_member_social',
  scopeSeparator: ' ',
  customHeaders: {
    'User-Agent': 'LinkedIn-Poster-App'
  }
}, async (accessToken, refreshToken, profile, done) => {
  try {
    // Fetch user profile using current LinkedIn API v2
    const profileResponse = await axios.get('https://api.linkedin.com/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    const userProfile = profileResponse.data;
    
    const user = {
      id: userProfile.sub, // LinkedIn's unique identifier
      name: userProfile.name,
      email: userProfile.email,
      picture: userProfile.picture,
      accessToken: accessToken,
      refreshToken: refreshToken,
      profile: userProfile
    };
    
    users.set(userProfile.sub, user);
    return done(null, user);
  } catch (error) {
    console.error('LinkedIn profile fetch error:', error.response?.data || error.message);
    return done(error, null);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  const user = users.get(id);
  done(null, user);
});

// Routes

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Test LinkedIn configuration endpoint
app.get('/api/test-config', (req, res) => {
  const config = {
    hasClientId: !!process.env.LINKEDIN_CLIENT_ID,
    hasClientSecret: !!process.env.LINKEDIN_CLIENT_SECRET,
    redirectUri: process.env.LINKEDIN_REDIRECT_URI,
    authUrl: `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.LINKEDIN_CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.LINKEDIN_REDIRECT_URI)}&scope=${encodeURIComponent('openid profile email w_member_social')}&state=test123`
  };
  res.json(config);
});

// LinkedIn OAuth routes with debugging
app.get('/auth/linkedin', (req, res, next) => {
  console.log('Starting LinkedIn OAuth flow...');
  console.log('Client ID:', process.env.LINKEDIN_CLIENT_ID ? 'Set' : 'Missing');
  console.log('Redirect URI:', process.env.LINKEDIN_REDIRECT_URI);
  
  passport.authenticate('linkedin', {
    scope: 'openid profile email w_member_social',
    state: Math.random().toString(36).substring(7)
  })(req, res, next);
});

app.get('/auth/linkedin/callback',
  passport.authenticate('linkedin', { 
    failureRedirect: '/?error=auth_failed',
    successRedirect: '/?connected=true'
  })
);

// Get user info
app.get('/api/user', (req, res) => {
  if (req.isAuthenticated()) {
    res.json({
      success: true,
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email
      }
    });
  } else {
    res.json({ success: false, message: 'Not authenticated' });
  }
});

// Logout
app.post('/api/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.json({ success: false, error: err.message });
    }
    res.json({ success: true });
  });
});

// Generate post via N8N workflow
app.post('/api/generate-post', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Please connect your LinkedIn account first' });
    }

    const { prompt, phoneNumber, whatsappNotify } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const user = req.user;
    
    // Send request to N8N workflow for post generation and publishing
    const n8nPayload = {
      userId: user.id,
      accessToken: user.accessToken,
      userEmail: user.email,
      userName: user.name,
      prompt: prompt,
      phoneNumber: phoneNumber,
      whatsappNotify: whatsappNotify,
      domain: req.body.domain || null,
      subdomain: req.body.subdomain || null,
      action: 'generate_and_post'
    };

    console.log('Sending to N8N workflow:', n8nPayload);
    
    if (!process.env.N8N_WEBHOOK_URL) {
      return res.status(500).json({ error: 'N8N webhook URL not configured' });
    }

    const n8nResponse = await axios.post(process.env.N8N_WEBHOOK_URL, n8nPayload, {
      timeout: 30000, // 30 second timeout
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('N8N Response:', n8nResponse.data);
    
    // N8N should return: { success: true, postUrl: string, content: string, imageUrl?: string }
    if (n8nResponse.data.success) {
      res.json({
        success: true,
        message: 'Post generated and published via N8N workflow',
        postUrl: n8nResponse.data.postUrl,
        content: n8nResponse.data.content,
        imageUrl: n8nResponse.data.imageUrl
      });
    } else {
      res.status(500).json({ 
        error: 'N8N workflow failed', 
        details: n8nResponse.data.error 
      });
    }
    
  } catch (error) {
    console.error('Error with N8N workflow:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to process via N8N workflow',
      details: error.response?.data || error.message
    });
  }
});

// Direct LinkedIn posting (backup method)
app.post('/api/post-to-linkedin', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { content, phoneNumber, whatsappNotify } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const user = req.user;
    
    // Post to LinkedIn using updated API
    const linkedinResponse = await postToLinkedIn(user.accessToken, content, user.id);
    
    if (linkedinResponse.success) {
      // Send WhatsApp notification if enabled
      if (whatsappNotify && phoneNumber) {
        await sendWhatsAppNotification(phoneNumber, content, linkedinResponse.postUrl);
      }
      
      res.json({
        success: true,
        message: 'Post published successfully',
        postUrl: linkedinResponse.postUrl
      });
    } else {
      res.status(500).json({ 
        error: 'Failed to post to LinkedIn', 
        details: linkedinResponse.error,
        apiDetails: linkedinResponse.details
      });
    }
  } catch (error) {
    console.error('Error posting to LinkedIn:', error);
    res.status(500).json({ 
      error: 'Failed to post to LinkedIn',
      details: error.message
    });
  }
});

// N8N webhook receiver (for WhatsApp notifications after successful post)
app.post('/api/webhook/whatsapp-notify', async (req, res) => {
  try {
    const { phoneNumber, content, postUrl, imageUrl, success } = req.body;
    
    console.log('Received N8N webhook for WhatsApp notification:', req.body);
    
    if (success && phoneNumber) {
      await sendWhatsAppNotificationWithImage(phoneNumber, content, postUrl, imageUrl);
      res.json({ success: true, message: 'WhatsApp notification sent' });
    } else {
      res.json({ success: false, message: 'No notification sent' });
    }
  } catch (error) {
    console.error('WhatsApp notification webhook error:', error);
    res.status(500).json({ error: 'Failed to send WhatsApp notification' });
  }
});

// Legacy N8N webhook endpoint (kept for backward compatibility)
app.post('/api/webhook/n8n', async (req, res) => {
  try {
    const { userId, content, phoneNumber } = req.body;
    
    const user = users.get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // This is now handled by the /api/generate-post endpoint
    res.json({ 
      success: true, 
      message: 'Use /api/generate-post endpoint instead',
      redirectTo: '/api/generate-post'
    });
  } catch (error) {
    console.error('N8N webhook error:', error);
    res.status(500).json({ error: 'N8N workflow failed' });
  }
});

// Helper Functions

async function generatePostContent(prompt) {
  // Mock AI content generation - replace with actual AI service
  const templates = {
    'wealth management': `🏦 Latest Trends in Wealth Management

The financial landscape is evolving rapidly! Here are key trends shaping wealth management in 2024:

✅ AI-Driven Portfolio Management
✅ ESG Investment Focus  
✅ Digital-First Client Experience
✅ Personalized Financial Planning
✅ Cryptocurrency Integration

The future of wealth management is about combining technology with human expertise to deliver exceptional client outcomes.

What trends are you seeing in your practice?

#WealthManagement #FinTech #Investment #FinancialPlanning #AI`,
    
    'default': `🚀 Exciting developments in the industry!

${prompt}

Stay tuned for more insights and trends.

#Business #Professional #Growth #Innovation`
  };
  
  // Simple keyword matching for demo
  const lowerPrompt = prompt.toLowerCase();
  if (lowerPrompt.includes('wealth') || lowerPrompt.includes('management')) {
    return templates['wealth management'];
  }
  
  return templates['default'];
}

async function postToLinkedIn(accessToken, content, userId) {
  try {
    // First, get the user's LinkedIn profile ID
    const profileResponse = await axios.get('https://api.linkedin.com/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    const linkedInUserId = profileResponse.data.sub;

    // Create the post using LinkedIn API v2
    const response = await axios.post('https://api.linkedin.com/rest/posts', {
      author: `urn:li:person:${linkedInUserId}`,
      commentary: content,
      visibility: 'PUBLIC',
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: []
      },
      lifecycleState: 'PUBLISHED'
    }, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'LinkedIn-Version': '202310',
        'X-Restli-Protocol-Version': '2.0.0'
      }
    });
    
    const postId = response.data.id;
    return {
      success: true,
      postId: postId,
      postUrl: `https://www.linkedin.com/feed/update/${postId}`
    };
  } catch (error) {
    console.error('LinkedIn API Error:', error.response?.data || error.message);
    
    // Fallback to older UGC Posts API if the new API fails
    try {
      console.log('Trying fallback UGC Posts API...');
      const fallbackResponse = await axios.post('https://api.linkedin.com/v2/ugcPosts', {
        author: `urn:li:person:${userId}`,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: content
            },
            shareMediaCategory: 'NONE'
          }
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
        }
      }, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0'
        }
      });
      
      return {
        success: true,
        postId: fallbackResponse.data.id,
        postUrl: `https://www.linkedin.com/feed/update/${fallbackResponse.data.id}`
      };
    } catch (fallbackError) {
      console.error('LinkedIn Fallback API Error:', fallbackError.response?.data || fallbackError.message);
      return { success: false, error: fallbackError.message };
    }
  }
}

async function sendWhatsAppNotification(phoneNumber, content, postUrl) {
  try {
    const message = `🎉 Your LinkedIn post has been published!

📝 Content Preview:
${content.substring(0, 100)}...

🔗 View Post: ${postUrl}

✅ Posted successfully via LinkedIn Poster App`;

    await twilioClient.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: `whatsapp:${phoneNumber}`,
      body: message
    });
    
    console.log(`WhatsApp notification sent to ${phoneNumber}`);
    return true;
  } catch (error) {
    console.error('WhatsApp notification error:', error);
    return false;
  }
}

async function sendWhatsAppNotificationWithImage(phoneNumber, content, postUrl, imageUrl) {
  try {
    const messageOptions = {
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: `whatsapp:${phoneNumber}`,
      body: `🎉 Your LinkedIn post has been published via N8N!

📝 Generated Content:
${content}

🔗 View Post: ${postUrl}

✅ Posted successfully with AI-generated content!`
    };

    // Add image if provided
    if (imageUrl) {
      messageOptions.mediaUrl = [imageUrl];
    }

    await twilioClient.messages.create(messageOptions);
    
    console.log(`WhatsApp notification with content sent to ${phoneNumber}`);
    return true;
  } catch (error) {
    console.error('WhatsApp notification with image error:', error);
    return false;
  }
}

// Start server
app.listen(PORT, () => {
  console.log(`🚀 LinkedIn Poster app running on http://localhost:${PORT}`);
  console.log('📱 Make sure to configure your LinkedIn app and Twilio credentials');
});

module.exports = app;