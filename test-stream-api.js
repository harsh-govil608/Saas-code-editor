const { StreamClient } = require('@stream-io/node-sdk');

async function testStreamAPI() {
  const apiKey = 'b4f5e5y58suv';
  const apiSecret = '9uenf638582wna3yymg4bxunmhda6q5dz84gm5uw2mxg2ewptg8s2cnbt85jes4u';
  
  console.log('Testing Stream.io API credentials...');
  console.log('API Key:', apiKey);
  console.log('API Secret:', apiSecret.substring(0, 10) + '...');
  
  try {
    const client = new StreamClient(apiKey, apiSecret);
    
    // Test creating a user token
    const userId = 'test-user-' + Date.now();
    const token = client.generateUserToken({ user_id: userId });
    console.log('\n✅ Successfully generated user token');
    console.log('Token:', token.substring(0, 20) + '...');
    
    // Test video features
    const video = client.video;
    
    // Try to create a call
    const callType = 'default';
    const callId = 'test-call-' + Date.now();
    
    console.log('\nAttempting to create a video call...');
    console.log('Call Type:', callType);
    console.log('Call ID:', callId);
    
    const call = video.call(callType, callId);
    const response = await call.getOrCreate({
      data: {
        created_by_id: userId,
        settings_override: {
          video: {
            enabled: true,
            access_request_enabled: false,
          },
          audio: {
            enabled: true,
            access_request_enabled: false,
          },
          screensharing: {
            enabled: true,
            access_request_enabled: false,
          },
        },
      },
    });
    
    console.log('\n✅ Successfully created video call!');
    console.log('Call created:', response.call.id);
    console.log('Call type:', response.call.type);
    console.log('Video enabled:', response.call.settings?.video?.enabled);
    console.log('Audio enabled:', response.call.settings?.audio?.enabled);
    console.log('Screen sharing enabled:', response.call.settings?.screensharing?.enabled);
    
    // Clean up - delete the test call
    await call.delete();
    console.log('\n✅ Test call cleaned up successfully');
    
    console.log('\n🎉 All Stream.io API tests passed! Video features are working.');
    
  } catch (error) {
    console.error('\n❌ Stream.io API test failed:');
    console.error('Error:', error.message);
    
    if (error.message?.includes('video is not enabled')) {
      console.error('\n⚠️ Video features are not enabled for this Stream.io application.');
      console.error('Please enable video/audio features in your Stream.io dashboard:');
      console.error('1. Go to https://dashboard.getstream.io/');
      console.error('2. Select your app');
      console.error('3. Navigate to the "Video & Audio" section');
      console.error('4. Enable video calling features');
    } else if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
      console.error('\n⚠️ Authentication failed. Please check your API credentials.');
    } else {
      console.error('\nFull error:', error);
    }
  }
}

testStreamAPI();