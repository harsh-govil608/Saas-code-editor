const { StreamClient } = require('@stream-io/node-sdk');

const apiKey = 'b4f5e5y58suv';
const apiSecret = '9uenf638582wna3yymg4bxunmhda6q5dz84gm5uw2mxg2ewptg8s2cnbt85jes4u';

async function testCredentials() {
    try {
        console.log('Testing Stream.io credentials...');
        console.log('API Key:', apiKey);
        console.log('---');

        const client = new StreamClient(apiKey, apiSecret);
        
        // Try to generate a token
        const userId = 'test-user-' + Date.now();
        const token = client.generateUserToken({ user_id: userId });
        console.log('✅ Token generation successful!');
        
        // Try to create a call
        const call = client.video.call('default', 'test-call-' + Date.now());
        
        await call.create({
            data: {
                created_by_id: userId,
                settings_override: {
                    video: {
                        enabled: true,
                    },
                    audio: {
                        enabled: true,
                    },
                    screensharing: {
                        enabled: true,
                    }
                }
            }
        });
        
        console.log('✅ Video call creation successful!');
        console.log('Your Stream.io credentials are valid and video is enabled!');
        
    } catch (error) {
        console.error('❌ Error testing credentials:');
        console.error('Message:', error.message);
        if (error.message.includes('video')) {
            console.error('\n⚠️  Video features are not enabled for this Stream.io app.');
            console.error('Please go to your Stream.io dashboard and enable Video & Audio features.');
        }
    }
}

testCredentials();