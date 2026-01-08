let updateClient;

const mockQuery = jest.fn();

jest.mock('../../config/database', () => ({
  query: mockQuery,
  QueryTypes: {
    RAW: 'RAW',
  },
}));

describe('updateClient', () => {
  const mockContext = { userInfoUId: 'user-id-123' };

  beforeEach(() => {
    jest.clearAllMocks();
    updateClient = require('../../controller/ClientController').updateClient;
  });

  it('should call sequelize.query with correct parameters and return result', async () => {
    const input = {
      clientId: 'abc-123',
      logo: 'https://cdn/logo.png',
    };

    const mockResult = [{ success: true }];
    mockQuery.mockResolvedValue(mockResult);

    const result = await updateClient(input, mockContext);

    expect(mockQuery).toHaveBeenCalledWith(
      `EXEC [usp_updateClient] @clientUid=:clientUid,@jsonData=:JsonArray`,
      {
        replacements: {
          JsonArray: JSON.stringify({ logo: input.logo }),
          clientUid: input.clientId,
        },
        type: 'RAW',
      }
    );

    expect(result).toEqual(mockResult);
  });

  it('should throw error when sequelize.query fails', async () => {
    const input = {
      clientId: 'abc-123',
      logo: 'https://cdn/logo.png',
    };

    const error = new Error('Sequelize error');
    mockQuery.mockRejectedValue(error);

    await expect(updateClient(input, mockContext)).rejects.toThrow('Sequelize error');
  });
});
