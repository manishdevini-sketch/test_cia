const { previousUpload } = require('../../controller/PreviousUploadController'); 
const sequelize = require('../../config/database');

jest.mock('../../config/database', () => ({
  query: jest.fn(),
  QueryTypes: {
    RAW: 'RAW',
  },
}));

describe('previousUpload controller', () => {
  const mockType = 'User';
  const mockProjectId = 123;

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return previous upload data when data exists', async () => {
    const mockData = [
      [{ id: 1, name: 'Upload 1' }, { id: 2, name: 'Upload 2' }]
    ];

    sequelize.query.mockResolvedValue(mockData);

    const result = await previousUpload(mockType, mockProjectId);

    expect(sequelize.query).toHaveBeenCalledWith(
      'EXEC usp_getpreviousuploads @Type=:Type, @ProjectId=:ProjectId',
      {
        replacements: {
          Type: mockType,
          ProjectId: mockProjectId,
        },
        type: 'RAW',
      }
    );

    expect(result).toEqual(mockData[0]);
  });

  it('should return null when no data is returned', async () => {
    sequelize.query.mockResolvedValue([[]]);

    const result = await previousUpload(mockType, mockProjectId);

    expect(result).toBeNull();
  });

  it('should throw an error if query fails', async () => {
    const mockError = new Error('Database error');
    sequelize.query.mockRejectedValue(mockError);

    await expect(previousUpload(mockType, mockProjectId)).rejects.toThrow('Database error');
  });
});
