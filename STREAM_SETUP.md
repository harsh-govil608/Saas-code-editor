# Stream.io Video Setup Guide

## Current Issue
You're seeing the error: **"video is not enabled for your account"**

This means your Stream.io account doesn't have video calling features activated.

## Solution

### Option 1: Enable Video in Stream.io (Recommended)

1. **Login to Stream.io Dashboard**
   - Go to https://getstream.io/dashboard
   - Sign in with your account

2. **Enable Video Feature**
   - Navigate to your app settings
   - Look for "Video & Audio" or "Video Calling" section
   - Enable the video feature
   - This might require:
     - Upgrading to a paid plan
     - OR requesting video access for trial accounts

3. **Update API Keys (if needed)**
   - After enabling video, you might get new API keys
   - Update them in your `.env.local`:
     ```
     NEXT_PUBLIC_STREAM_API_KEY=your_new_api_key
     STREAM_SECRET_KEY=your_new_secret_key
     ```

4. **Restart the Application**
   ```bash
   # Stop the current servers (Ctrl+C)
   # Then restart:
   npm run dev
   npx convex dev
   ```

### Option 2: Use Demo Mode (Current Setup)

The application now includes a **Mock Meeting Room** that activates automatically when Stream.io video is not available:

- **Features in Demo Mode:**
  - Full code editor with Monaco
  - UI controls for camera/mic (visual only)
  - Meeting room layout
  - All code editing features work

- **How to Access:**
  1. Click "Start Meeting" or "Join Meeting"
  2. The app will automatically use the demo interface
  3. You can still use the collaborative code editor

### Option 3: Use Alternative Video Service

If you need real video calling, consider:
1. **Daily.co** - Easy integration, generous free tier
2. **Agora.io** - Good for real-time features
3. **Twilio Video** - Enterprise-grade solution
4. **Jitsi** - Open source option

## Testing the Application

Even without video enabled, you can:
1. Test the code editor functionality
2. Navigate through all pages
3. Create and join meeting rooms (demo mode)
4. Test the UI/UX flow

## Need Help?

- Stream.io Support: https://getstream.io/support
- Stream.io Docs: https://getstream.io/video/docs/
- Check your plan: https://getstream.io/dashboard/organization/billing

## Note
The application is fully functional except for live video streaming. The code editor, authentication, and all other features work perfectly!