const axios = require('axios');
const qs = require('qs'); // To help with encoding form data
const config = require('../config')
// Define your credentials and API details
const tenantId = config.TENANT_ID; // Your Azure tenant ID
const clientId = config.CLIENT_ID; // Your application/client ID
const clientSecret = config.CLIENT_SECRET; // Your application/client secret
const resource = `api://${config.APPID}`; // Resource/API ID you are accessing

// OAuth2 Token Endpoint URL
const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/token`;

// Function to get the token
module.exports.acquireToken = async () =>{
    try {
        // Prepare the form data for the POST request
        const data = qs.stringify({
            grant_type: 'client_credentials',
            client_id: clientId,
            client_secret: clientSecret,
            resource
        });

        // Make the POST request to get the token
        const response = await axios.post(tokenUrl, data, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        // Extract and return the access token
        return response?.data?.access_token;

    } catch (error) {
        console.error('Error fetching the token:', error.response ? error.response.data : error.message);
        throw error;
    }
}