const { StreamClient } = require('@stream-io/node-sdk');

// Test Stream.io DEMO credentials
async function testStreamCredentials() {
    const apiKey = 'mmhfdzb5evj2';
    const apiSecret = 'fb36h5rngfncn8p5q7dr75nm4n6c4c7v3kzk8869qbmz9jqv3yqt8kdnru26ppu9';
    
    console.log('Testing Stream.io DEMO credentials...');
    console.log('API Key:', apiKey);
    
    try {
        // Create Stream client
        const client = new StreamClient(apiKey, apiSecret);
        
        // Generate a test token
        const token = client.generateUserToken({ user_id: 'test-user-123' });
        
        console.log('\n✅ Success! Stream.io DEMO credentials are valid');
        console.log('Generated token length:', token.length);
        
        // Try to create a test call
        const call = client.video.call('default', 'test-call-' + Date.now());
        await call.create({
            data: {
                created_by_id: 'test-user-123',
                settings_override: {
                    screensharing: {
                        enabled: true
                    }
                }
            }
        });
        
        console.log('✅ Successfully created a test video call!');
        console.log('Call ID:', call.id);
        
        return true;
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        return false;
    }
}

testStreamCredentials();