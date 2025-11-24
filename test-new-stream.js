const { StreamClient } = require('@stream-io/node-sdk');

// Test your new Stream.io credentials
async function testStreamCredentials() {
    const apiKey = '6myd7726qsxq';
    const apiSecret = 'c6wpm3bhyz7veu38cug4km7ae6xycxfs8nqynscmd8fsuj7tmdebpzq46kuq9m3h';
    
    console.log('Testing your NEW Stream.io credentials...');
    console.log('API Key:', apiKey);
    
    try {
        // Create Stream client
        const client = new StreamClient(apiKey, apiSecret);
        
        // Generate a test token
        const userId = 'test-user-' + Date.now();
        const token = client.generateUserToken({ user_id: userId });
        
        console.log('\n✅ Step 1: Token generation successful!');
        console.log('Generated token length:', token.length);
        
        // Try to create a test call
        const callId = 'test-call-' + Date.now();
        const call = client.video.call('default', callId);
        
        await call.create({
            data: {
                created_by_id: userId,
                settings_override: {
                    screensharing: {
                        enabled: true,
                        access_request_enabled: false
                    },
                    recording: {
                        mode: 'disabled'
                    }
                }
            }
        });
        
        console.log('\n✅ Step 2: Video call creation successful!');
        console.log('Call ID:', call.id);
        console.log('\n🎉 SUCCESS! Your Stream.io credentials are working perfectly!');
        console.log('Video calling is now enabled in your application.');
        
        return true;
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        if (error.message.includes('403')) {
            console.log('\n⚠️  This means your app might not have video enabled.');
            console.log('Please check in Stream.io dashboard that "Video & Audio" is enabled.');
        }
        return false;
    }
}

testStreamCredentials();