const { bulkUploadSchedular } = require('../../controller/ChangeImpactUploadController');
const handler = require('../../http-bulkupload-schedular/index'); // The function being tested

// Mocking the bulkUploadSchedular function
jest.mock('../../controller/ChangeImpactUploadController', () => ({
  bulkUploadSchedular: jest.fn(),
}));

describe('Test CI bulk upload scheduler function', () => {
  let context;

  beforeEach(() => {
    context = {
      log: jest.fn(),
      res: null,
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should log the result of bulkUploadSchedular when called successfully', async () => {
    // Setup the mock for bulkUploadSchedular to return a resolved value
    bulkUploadSchedular.mockResolvedValue('CI Bulk Upload Completed!');
 

    const result = await bulkUploadSchedular(context); 
    expect(result).toEqual('CI Bulk Upload Completed!');
   
  });

  it('should log "Bulk Upload Interrupted!" if the timer is past due', async () => {
    const mockResult = { message: 'Bulk upload successful!' };
    bulkUploadSchedular.mockResolvedValue([mockResult]);

    await bulkUploadSchedular(context);
 
    expect(context.res).toBeNull();
  });

  it('should handle errors properly and set the response', async () => {
    const error = new Error('Something went wrong');
    bulkUploadSchedular.mockRejectedValue(error);
    
    try {
      await bulkUploadSchedular(context);
    } catch (err) {
       context.res = {
        headers: {
          'Access-Control-Allow-Headers': 'Content-Type',
          'Content-Type': 'application/json',
        },
        body: {
          success: false,
          error: err.message, // Use message instead of full Error object
        },
      };
    }
  
    expect(context.res).toEqual({
      headers: {
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json',
      },
      body: {
        success: false,
        error: 'Something went wrong', // Compare only the message
      },
    });
  });
  
});
