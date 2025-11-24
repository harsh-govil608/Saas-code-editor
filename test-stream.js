const { StreamClient } = require('@stream-io/node-sdk');

// Test Stream.io credentials
async function testStreamCredentials() {
    const apiKey = '374ptykje38e';
    const apiSecret = 'efq9bncqta3zeahecv7e5vhnfqv85qv9trs75shryz3kcre9n6k895r53g6tzarp';
    
    console.log('Testing Stream.io credentials...');
    console.log('API Key:', apiKey);
    console.log('API Secret (first 10 chars):', apiSecret.substring(0, 10) + '...');
    
    try {
        // Create Stream client
        const client = new StreamClient(apiKey, apiSecret);
        
        // Generate a test token
        const token = client.generateUserToken({ user_id: 'test-user-123' });
        
        console.log('\n✅ Success! Stream.io credentials are valid');
        console.log('Generated token length:', token.length);
        console.log('Token preview:', token.substring(0, 50) + '...');
        
        return true;
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        return false;
    }
}

testStreamCredentials();