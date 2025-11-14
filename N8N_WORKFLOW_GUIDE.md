# N8N Workflow Setup for LinkedIn Poster

This document explains how to set up the N8N workflow that handles AI content generation and LinkedIn posting.

## Workflow Overview

The N8N workflow should:
1. Receive webhook data from the LinkedIn Poster app
2. Generate AI content based on the prompt
3. Optionally generate an image
4. Post to LinkedIn using the user's access token
5. Send WhatsApp notification with the generated content

## Required N8N Nodes

### 1. Webhook Node (Trigger)
**Configuration:**
- HTTP Method: POST
- Path: `/linkedin-poster-webhook`
- Response Mode: Respond When Last Node Finishes

**Expected Input:**
```json
{
  "userId": "user_linkedin_id",
  "accessToken": "linkedin_access_token",
  "userEmail": "user@example.com",
  "userName": "User Name",
  "prompt": "Generate me a post on latest trends in Wealth management",
  "phoneNumber": "+1234567890",
  "whatsappNotify": true,
  "action": "generate_and_post"
}
```

### 2. OpenAI Node (Content Generation)
**Configuration:**
- Operation: Text
- Model: gpt-4 or gpt-3.5-turbo
- Prompt: `Generate a professional LinkedIn post about: {{ $json.prompt }}`

**Advanced Settings:**
```
You are a LinkedIn content expert. Generate a professional, engaging post about the given topic. 

Requirements:
- Use emojis appropriately
- Include relevant hashtags
- Make it engaging and professional
- Keep it under 3000 characters
- Format with proper line breaks

Topic: {{ $json.prompt }}
```

### 3. DALL-E Node (Optional - Image Generation)
**Configuration:**
- Operation: Generate an Image
- Prompt: `Professional business illustration for: {{ $json.prompt }}`
- Size: 1024x1024
- Quality: standard

### 4. LinkedIn API Node (Post Publishing)
**Configuration:**
- Operation: HTTP Request
- Method: POST
- URL: `https://api.linkedin.com/rest/posts`

**Headers:**
```json
{
  "Authorization": "Bearer {{ $json.accessToken }}",
  "Content-Type": "application/json",
  "LinkedIn-Version": "202310",
  "X-Restli-Protocol-Version": "2.0.0"
}
```

**Body:**
```json
{
  "author": "urn:li:person:{{ $json.userId }}",
  "commentary": "{{ $node['OpenAI'].json.choices[0].message.content }}",
  "visibility": "PUBLIC",
  "distribution": {
    "feedDistribution": "MAIN_FEED",
    "targetEntities": [],
    "thirdPartyDistributionChannels": []
  },
  "lifecycleState": "PUBLISHED"
}
```

### 5. WhatsApp Notification Node (HTTP Request)
**Configuration:**
- Method: POST
- URL: `http://your-app-server.com/api/webhook/whatsapp-notify`

**Body:**
```json
{
  "phoneNumber": "{{ $json.phoneNumber }}",
  "content": "{{ $node['OpenAI'].json.choices[0].message.content }}",
  "postUrl": "https://www.linkedin.com/feed/update/{{ $node['LinkedIn API'].json.id }}",
  "imageUrl": "{{ $node['DALL-E'] ? $node['DALL-E'].json.data[0].url : null }}",
  "success": true
}
```

### 6. Response Node
**Configuration:**
- Response Body:
```json
{
  "success": true,
  "postUrl": "https://www.linkedin.com/feed/update/{{ $node['LinkedIn API'].json.id }}",
  "content": "{{ $node['OpenAI'].json.choices[0].message.content }}",
  "imageUrl": "{{ $node['DALL-E'] ? $node['DALL-E'].json.data[0].url : null }}"
}
```

## Workflow Flow

```
Webhook → OpenAI → DALL-E (optional) → LinkedIn API → WhatsApp Notification → Response
```

## Error Handling

Add error handling nodes after each API call:

### If OpenAI Fails:
```json
{
  "success": false,
  "error": "Failed to generate content",
  "details": "{{ $json.error }}"
}
```

### If LinkedIn API Fails:
```json
{
  "success": false,
  "error": "Failed to post to LinkedIn",
  "details": "{{ $json.error }}"
}
```

## Environment Variables in N8N

Set these environment variables in your N8N instance:

```
OPENAI_API_KEY=your_openai_api_key
LINKEDIN_APP_SERVER_URL=http://your-app-server.com
```

## Testing the Workflow

### Test Payload:
```json
{
  "userId": "test-user-id",
  "accessToken": "test-access-token",
  "userEmail": "test@example.com",
  "userName": "Test User",
  "prompt": "Generate a post about AI in finance",
  "phoneNumber": "+1234567890",
  "whatsappNotify": true,
  "action": "generate_and_post"
}
```

### Expected Response:
```json
{
  "success": true,
  "postUrl": "https://www.linkedin.com/feed/update/urn:li:share:1234567890",
  "content": "🤖 AI is revolutionizing finance...",
  "imageUrl": "https://oaidalleapiprodscus.blob.core.windows.net/..."
}
```

## Webhook URL Configuration

Update your LinkedIn Poster app's `.env` file:

```env
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/linkedin-poster-webhook
```

## Advanced Features

### 1. Content Templates
Create different templates based on prompt keywords:

```javascript
// In N8N Code Node
const prompt = items[0].json.prompt.toLowerCase();
let template = "Generate a professional LinkedIn post about: ";

if (prompt.includes('wealth') || prompt.includes('finance')) {
  template = "Generate a financial expertise LinkedIn post about: ";
} else if (prompt.includes('tech') || prompt.includes('ai')) {
  template = "Generate a technology-focused LinkedIn post about: ";
}

return [{ json: { enhancedPrompt: template + items[0].json.prompt } }];
```

### 2. Image Style Customization
Customize DALL-E prompts based on content type:

```javascript
const content = items[0].json.prompt;
let imageStyle = "professional business illustration, clean design, corporate style";

if (content.includes('finance')) {
  imageStyle = "financial charts and graphs, professional, blue and green colors";
} else if (content.includes('tech')) {
  imageStyle = "modern technology illustration, futuristic, blue and purple colors";
}

return [{ json: { imagePrompt: `${imageStyle} for: ${content}` } }];
```

### 3. Posting Schedule
Add scheduling logic:

```javascript
const now = new Date();
const isBusinessHours = now.getHours() >= 9 && now.getHours() <= 17;
const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;

if (!isBusinessHours || !isWeekday) {
  // Schedule for next business day at 9 AM
  throw new Error('Scheduled for optimal posting time');
}
```

## Monitoring and Logging

Add logging nodes to track:
- Post generation success rates
- LinkedIn API response times
- WhatsApp delivery status
- Error patterns

## Security Considerations

1. **Access Token Security**: Never log access tokens
2. **Rate Limiting**: Implement rate limits for API calls
3. **Input Validation**: Validate all webhook inputs
4. **Error Sanitization**: Don't expose sensitive data in errors

## Troubleshooting

### Common Issues:

1. **LinkedIn API 401**: Access token expired or invalid
2. **OpenAI Timeout**: Increase timeout or retry logic
3. **WhatsApp Delivery**: Check phone number format
4. **N8N Memory**: Optimize workflow for large responses

### Debug Mode:
Enable debug mode in N8N to see detailed execution logs and identify bottlenecks.

This workflow provides a complete automated solution for AI-powered LinkedIn content generation and posting with WhatsApp notifications.