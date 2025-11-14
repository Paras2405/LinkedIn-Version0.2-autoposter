# LinkedIn Poster App 🚀

A comprehensive LinkedIn OAuth integration with AI-powered content generation and WhatsApp notifications.

## Features ✨

- **LinkedIn OAuth Integration** - Secure authentication with LinkedIn
- **AI Content Generation** - Generate professional posts using AI
- **WhatsApp Notifications** - Get notified when posts are published
- **Real-time Preview** - See your post before publishing
- **N8N Integration** - Backend workflow automation
- **Responsive Design** - Works on all devices

## Setup Instructions 📋

### 1. Install Dependencies

```bash
cd linkedin-poster
npm install
```

### 2. LinkedIn App Setup

1. Go to [LinkedIn Developer Portal](https://developer.linkedin.com/)
2. Create a new app
3. Add these redirect URLs:
   - `http://localhost:3000/auth/linkedin/callback`
4. Copy Client ID and Client Secret

### 3. Twilio Setup (for WhatsApp)

1. Sign up at [Twilio](https://www.twilio.com/)
2. Get WhatsApp Business API access
3. Copy Account SID and Auth Token

### 4. Environment Configuration

Update `.env` file:

```env
# LinkedIn OAuth
LINKEDIN_CLIENT_ID=your_actual_client_id
LINKEDIN_CLIENT_SECRET=your_actual_client_secret
LINKEDIN_REDIRECT_URI=http://localhost:3000/auth/linkedin/callback

# Session Secret
SESSION_SECRET=your-super-secret-session-key

# Twilio WhatsApp
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886

# N8N Webhook
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/linkedin-post

# Server
PORT=3000
```

### 5. Run the Application

```bash
npm start
```

Visit: `http://localhost:3000`

## Usage Guide 🎯

### Step 1: Connect LinkedIn Account
1. Click "Connect LinkedIn" button
2. Authorize the app in LinkedIn
3. You'll be redirected back with connected status

### Step 2: Configure Settings
1. Enter your phone number (with country code)
2. Toggle WhatsApp notifications ON/OFF

### Step 3: Generate & Post via N8N
1. Enter your prompt (e.g., "Generate me a post on latest trends in Wealth management")
2. Click "Generate & Post via N8N"
3. **AI content generation and LinkedIn posting happens automatically**
4. **No preview needed - posts directly via N8N workflow**

### Step 4: Receive Notifications
1. Post is automatically published to LinkedIn
2. WhatsApp notification sent with full content and image (if enabled)
3. Click "View Post" to see the published content

## API Endpoints 🔗

### Authentication
- `GET /auth/linkedin` - Initiate LinkedIn OAuth
- `GET /auth/linkedin/callback` - OAuth callback
- `GET /api/user` - Get current user info
- `POST /api/logout` - Logout user

### Content Management
- `POST /api/generate-post` - Generate post content
- `POST /api/post-to-linkedin` - Publish to LinkedIn
- `POST /api/webhook/n8n` - N8N webhook endpoint

## N8N Workflow Integration 🔄

Create an N8N workflow with:

1. **Webhook Node** - Receives post data
2. **LinkedIn Node** - Posts to LinkedIn
3. **WhatsApp Node** - Sends notifications

Example workflow structure:
```
Webhook → LinkedIn API → WhatsApp Notification
```

## File Structure 📁

```
linkedin-poster/
├── public/
│   ├── index.html      # Main UI
│   └── app.js          # Frontend JavaScript
├── server.js           # Express server
├── package.json        # Dependencies
├── .env               # Environment variables
└── README.md          # This file
```

## Security Features 🔒

- **Session Management** - Secure user sessions
- **OAuth 2.0** - Industry-standard authentication
- **Input Validation** - Sanitized user inputs
- **CORS Protection** - Cross-origin request security
- **Environment Variables** - Sensitive data protection

## Customization Options ⚙️

### AI Content Generation
Replace the mock `generatePostContent()` function with:
- OpenAI GPT API
- Google Bard API
- Custom ML models

### Database Integration
Add persistent storage:
- MongoDB
- PostgreSQL
- SQLite

### Additional Features
- Post scheduling
- Analytics dashboard
- Multiple social platforms
- Team collaboration

## Troubleshooting 🛠️

### Common Issues

1. **LinkedIn OAuth Failed**
   - Check Client ID/Secret
   - Verify redirect URL
   - Ensure app is published

2. **WhatsApp Not Working**
   - Verify Twilio credentials
   - Check phone number format
   - Ensure WhatsApp Business API access

3. **Posts Not Publishing**
   - Check LinkedIn API permissions
   - Verify access token validity
   - Review error logs

### Debug Mode

Enable debug logging:
```javascript
// In server.js
console.log('Debug info:', debugData);
```

## Production Deployment 🚀

### Environment Setup
1. Use HTTPS (required for LinkedIn OAuth)
2. Update redirect URLs
3. Set secure session cookies
4. Enable CORS for production domains

### Hosting Options
- Heroku
- Vercel
- AWS EC2
- Digital Ocean

## Support 💬

For issues or questions:
1. Check the troubleshooting guide
2. Review API documentation
3. Open GitHub issues
4. Contact support team

## License 📄

MIT License - see LICENSE file for details.

---

**Happy Posting! 🎉**

Transform your LinkedIn presence with AI-powered content generation and seamless automation.