# Installation Guide for LinkedIn Poster App

## Quick Start 🚀

Run this batch file to install everything automatically:

```bash
install.bat
```

Or follow the manual steps below:

## Manual Installation Steps

### 1. Install Node.js Dependencies
```bash
npm install
```

### 2. Set Up LinkedIn Developer App

1. **Go to LinkedIn Developer Portal**
   - Visit: https://developer.linkedin.com/
   - Sign in with your LinkedIn account

2. **Create New App**
   - Click "Create App"
   - Fill in app details:
     - App name: "LinkedIn Poster"
     - LinkedIn Page: Your company page
     - Privacy policy URL: (your website)
     - App logo: Upload a logo

3. **Configure OAuth Settings**
   - Go to "Auth" tab
   - Add redirect URL: `http://localhost:3000/auth/linkedin/callback`
   - Add these Products (required for scopes):
     - **Sign In with LinkedIn using OpenID Connect**
     - **Share on LinkedIn**
   - Request these scopes:
     - `openid` (OpenID Connect authentication)
     - `profile` (to access profile info)
     - `email` (to access email)
     - `w_member_social` (to post on behalf of user)

4. **Get Credentials**
   - Copy "Client ID" and "Client Secret"
   - Update `.env` file with these values

### 3. Set Up Twilio for WhatsApp

1. **Create Twilio Account**
   - Visit: https://www.twilio.com/
   - Sign up for free account

2. **Enable WhatsApp Business API**
   - Go to Console > Messaging > WhatsApp
   - Follow setup instructions
   - Get approved for WhatsApp Business API

3. **Get Credentials**
   - Account SID: From Twilio Console Dashboard
   - Auth Token: From Twilio Console Dashboard  
   - WhatsApp From Number: Usually `whatsapp:+14155238886`

4. **Test WhatsApp**
   - Send test message to verify setup
   - Add your phone number to sandbox (for testing)

### 4. Environment Configuration

Update `.env` file with your actual credentials:

```env
# LinkedIn OAuth (REQUIRED)
LINKEDIN_CLIENT_ID=your_actual_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_actual_linkedin_client_secret
LINKEDIN_REDIRECT_URI=http://localhost:3000/auth/linkedin/callback

# Session Secret (REQUIRED)
SESSION_SECRET=change-this-to-a-random-string-abc123xyz

# Twilio WhatsApp (OPTIONAL)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886

# N8N Webhook (OPTIONAL)
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/linkedin-post

# Server Configuration
PORT=3000
NODE_ENV=development
```

### 5. Run the Application

```bash
# Start the server
npm start

# For development with auto-reload
npm run dev
```

### 6. Test the Application

1. Open browser: `http://localhost:3000`
2. Click "Connect LinkedIn"
3. Authorize the app
4. Enter phone number
5. Generate and publish a test post

## Verification Checklist ✅

Before using the app, verify:

- [ ] LinkedIn app is created and configured
- [ ] OAuth redirect URL is correct
- [ ] LinkedIn scopes are approved
- [ ] Twilio account is set up (for WhatsApp)
- [ ] Environment variables are configured
- [ ] Server starts without errors
- [ ] Can connect to LinkedIn successfully
- [ ] Can generate posts
- [ ] Can publish to LinkedIn

## Common Setup Issues 🛠️

### LinkedIn OAuth Issues

**Problem**: "redirect_uri_mismatch" error
**Solution**: Ensure redirect URL in LinkedIn app matches exactly: `http://localhost:3000/auth/linkedin/callback`

**Problem**: "insufficient_scope" error  
**Solution**: Request proper scopes in LinkedIn app: `openid`, `profile`, `email`, `w_member_social`

**Problem**: "failed to fetch user profile" error
**Solution**: 
1. Ensure you've added the required Products in LinkedIn app:
   - Sign In with LinkedIn using OpenID Connect
   - Share on LinkedIn
2. Verify your app is approved and scopes are granted
3. Check that your LinkedIn app is in "Live" status, not "Development"

**Problem**: "Invalid scope" error
**Solution**: Make sure you're using current LinkedIn API v2 scopes, not deprecated v1 scopes

### WhatsApp Issues

**Problem**: WhatsApp messages not sending
**Solution**: 
1. Verify Twilio credentials
2. Check phone number format: `+1234567890`
3. Ensure WhatsApp Business API is approved

### Server Issues

**Problem**: "Port already in use" error
**Solution**: 
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
PORT=3001 npm start
```

**Problem**: "Module not found" errors
**Solution**: 
```bash
# Clean install dependencies
rm -rf node_modules package-lock.json
npm install
```

## Production Setup 🌐

For production deployment:

1. **Use HTTPS** (required for LinkedIn OAuth)
2. **Update redirect URLs** to production domain
3. **Set secure session cookies**:
   ```javascript
   cookie: { secure: true, httpOnly: true }
   ```
4. **Use environment-specific configs**
5. **Set up proper logging**
6. **Configure database** for user persistence

## Need Help? 💬

If you encounter issues:

1. Check this guide first
2. Review error logs in console
3. Verify all credentials are correct
4. Test with simple examples
5. Check LinkedIn/Twilio documentation

## Next Steps 🎯

After successful setup:

1. Customize post templates
2. Integrate with AI services (OpenAI, etc.)
3. Set up N8N workflows
4. Add analytics and reporting
5. Deploy to production environment

Happy posting! 🚀