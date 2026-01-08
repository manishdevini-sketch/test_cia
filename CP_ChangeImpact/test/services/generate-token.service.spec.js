const axios = require('axios');
const { acquireToken } = require('../../services/generate-token.service');
jest.mock('@azure/msal-node');  // Mocking the msal-node module
jest.mock('axios');

jest.mock('@azure/msal-node', () => ({
    ConfidentialClientApplication: jest.fn().mockImplementation(() => {
        return {
            acquireTokenByClientCredential: jest.fn().mockResolvedValue({ accessToken: 'mockToken' }),
        };
    })
  }))

describe('acquireToken', () => {

    afterEach(() => {
        jest.clearAllMocks();  // Clear mocks after each test
    });

    it('should successfully acquire an access token', async () => {
        axios.post.mockResolvedValue({ data: { access_token: 'mockToken' } });
        // Mock the response from acquireTokenByClientCredential
        const token = await acquireToken();
        // Verify the token is returned correctly
        expect(token).toBe('mockToken');
        // Ensure Axios was called
        expect(axios.post).toHaveBeenCalled();
    });
});
