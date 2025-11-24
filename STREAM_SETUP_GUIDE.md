# Stream.io Video Setup Guide

## Current Issue
Your Stream.io account shows: "video is not enabled for your account"

## How to Fix

### Step 1: Get Video-Enabled Credentials

1. Go to https://dashboard.getstream.io/
2. Sign up or log in
3. Create a new app (or select existing)
4. In the app dashboard, go to "Video & Audio" section
5. Enable "Video Calling" feature
6. Get your credentials:
   - API Key (starts with your app name)
   - API Secret (keep this secure!)

### Step 2: Update Your Environment Variables

Replace the credentials in your `.env.local` file:

```env
NEXT_PUBLIC_STREAM_API_KEY=your_new_api_key_here
STREAM_SECRET_KEY=your_new_secret_key_here
```

### Step 3: Restart Your Application

```bash
# Stop the current server (Ctrl+C)
# Start it again
npm run dev
```

## Features That Will Work After Setup

✅ **Camera Control**: Turn camera on/off
✅ **Microphone Control**: Mute/unmute
✅ **Screen Sharing**: Share your screen with participants
✅ **Multiple Participants**: Support for multiple users in a call
✅ **Layout Options**: Grid view and Speaker view
✅ **Device Settings**: Choose camera/microphone devices

## Testing Your Setup

1. Create a meeting: Click "New Call" on home page
2. Join with meeting ID from another browser/device
3. Test controls:
   - Click camera button to toggle video
   - Click mic button to toggle audio
   - Click screen share button to share screen
   - Click settings for device selection

## Free Tier Limits

Stream.io free tier typically includes:
- 100 max participants
- 25 concurrent participants
- 10,000 minutes/month
- All video features enabled

## Need Help?

- Stream.io Docs: https://getstream.io/video/docs/
- Support: https://getstream.io/support/

## Alternative: Local Testing

For local development without Stream.io, you can use WebRTC directly, but this requires significant additional setup and won't work for production.