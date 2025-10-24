# D-ID Setup Guide for MediAssist AI

## Current Status ✅

- **Static Avatar Image**: ✅ **ACTIVE** - Doctor image is displaying now
- **D-ID Video Integration**: 📋 **READY FOR SETUP** - Framework in place, waiting for API key

---

## What is D-ID?

D-ID creates **animated talking head videos** from static images. When integrated, your doctor avatar will:
- Speak the responses with realistic lip-sync
- Blink and look natural
- Respond to text input with personalized videos

**Website**: https://www.d-id.com/

---

## Step 1: Create D-ID Account & Get API Key

1. Go to https://www.d-id.com/
2. Click **Sign Up**
3. Create an account (free tier available)
4. Go to **Settings → API Keys**
5. Create a new API key (keep it secure!)
6. Copy your API key

---

## Step 2: Add API Key to Your Project

### Option A: Environment Variables (Recommended)

Create a `.env.local` file in your project root:

```
VITE_DID_API_KEY=your_api_key_here
```

**Important**: Never commit `.env.local` to Git. It's already in `.gitignore`.

### Option B: Using DevServerControl (For Testing)

```bash
# Via the DevServerControl tool:
set_env_variable: ['VITE_DID_API_KEY', 'your_api_key_here']
```

---

## Step 3: Enable D-ID in Your Chat

Open `client/pages/Index.tsx` and find the `sendToBackend` function (around line 42).

**Uncomment the D-ID section**:

```typescript
// OPTIONAL: Generate animated D-ID video for doctor response
// Uncomment below and set VITE_DID_API_KEY environment variable to enable
try {
  const apiKey = import.meta.env.VITE_DID_API_KEY;
  if (apiKey) {
    const videoUrl = await generateDoctorResponseVideo(doctorResponse, apiKey);
    if (videoUrl) {
      displayDoctorVideo(videoUrl);
    }
  }
} catch (error) {
  console.error("D-ID video generation failed, using static image:", error);
}
```

Change to:

```typescript
// Generate animated D-ID video for doctor response
try {
  const apiKey = import.meta.env.VITE_DID_API_KEY;
  if (apiKey) {
    const videoUrl = await generateDoctorResponseVideo(doctorResponse, apiKey);
    if (videoUrl) {
      displayDoctorVideo(videoUrl);
    }
  }
} catch (error) {
  console.error("D-ID video generation failed, using static image:", error);
}
```

---

## Step 4: Implement D-ID API Calls

The integration file `client/utils/didIntegration.ts` has placeholder comments for actual API implementation.

**Replace the placeholder in `createDIDVideo` function** (around line 56):

```typescript
// Current placeholder code:
console.log("TODO: Implement D-ID API integration with config:", config);
return { videoUrl: "", videoId: "placeholder", status: "failed" };

// Replace with actual D-ID API call:
const response = await fetch('https://api.d-id.com/talks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${config.apiKey}`
  },
  body: JSON.stringify({
    source_url: config.imageUrl,
    script: {
      type: 'text',
      input: config.scriptText,
      provider: {
        type: 'google',
        voice_id: 'en-US-Neural2-C' // Female voice
      }
    },
    config: {
      fluent: true,
      pad_audio: 0.0,
      stitch: true
    },
    background: {
      color: '#E5F0FD'
    }
  })
});

if (!response.ok) {
  throw new Error(`D-ID API error: ${response.statusText}`);
}

const data = await response.json();
return {
  videoUrl: data.result_url,
  videoId: data.id,
  status: 'done'
};
```

---

## Step 5: Test the Integration

1. Set your API key in `.env.local`
2. Restart the dev server
3. Send a message to the doctor in the chat
4. The avatar should animate with a lip-synced video response
5. If it fails, check the browser console for error messages

---

## Available Functions

### `generateDoctorResponseVideo(text, apiKey)`
Creates a video of the doctor speaking a response.

```typescript
const videoUrl = await generateDoctorResponseVideo(
  "Here's my medical advice...",
  apiKey
);
displayDoctorVideo(videoUrl);
```

### `generateDoctorGreetingVideo(apiKey, doctorName)`
Creates a greeting video on app load.

```typescript
useEffect(() => {
  const greeting = await generateDoctorGreetingVideo(apiKey, "Dr. AI");
  displayDoctorVideo(greeting);
}, []);
```

### `displayDoctorVideo(videoUrl)`
Shows the video on the page.

```typescript
displayDoctorVideo(videoUrl);
```

---

## Voice Options

D-ID supports multiple voices. Update `voice_id` in the API call:

- `en-US-Neural2-C` - Female (default)
- `en-US-Neural2-A` - Male
- `en-US-Neural2-E` - Female (different)
- More available: [D-ID Docs](https://docs.d-id.com/)

---

## Troubleshooting

### "API Key not found"
- Check `.env.local` exists and has `VITE_DID_API_KEY`
- Restart dev server after changing env variables
- Check browser console for the actual value

### "D-ID returns 401 Unauthorized"
- Verify API key is correct
- Check API key hasn't expired
- Regenerate key in D-ID dashboard if needed

### "Video takes too long to load"
- D-ID takes 20-60 seconds per video (normal)
- Add loading spinner while generating
- Cache videos to avoid regenerating same response

### "Avatar shows static image instead of video"
- D-ID integration not enabled (commented out code)
- API call failed silently (check console)
- Video generation failed (check D-ID response)

---

## Pricing & Limits

**Free Tier**:
- Limited API calls per month
- Videos generated on-demand

**Paid Plans**:
- Higher video generation limits
- Faster processing
- Priority support

See: https://www.d-id.com/pricing/

---

## Doctor Image URL

Your current doctor image is loaded from:
```
https://cdn.builder.io/api/v1/image/assets%2F8ca3ebb1e3324f17ace3ce4721801c24%2F2c2a4f6a6356431bbb46993a51745ba2?format=webp&width=800
```

For **local deployment**, save the image to `public/dr_avatar.jpg` and update the image URL:
```typescript
imageUrl: "/dr_avatar.jpg"
```

---

## Next Steps

1. ✅ **Static image is working** - Doctor avatar visible
2. 📋 **Sign up for D-ID** - Get API key
3. 📋 **Add environment variable** - Set API key
4. 📋 **Uncomment D-ID code** - Enable integration
5. 📋 **Implement API calls** - Replace placeholders
6. 🎬 **Test with chat** - Send a message and see video

---

## Resources

- **D-ID API Docs**: https://docs.d-id.com/reference/getting-started-with-your-api
- **D-ID Dashboard**: https://console.d-id.com/
- **Integration File**: `client/utils/didIntegration.ts`
- **Chat Component**: `client/pages/Index.tsx`

Good luck! 🎬👨‍⚕️
