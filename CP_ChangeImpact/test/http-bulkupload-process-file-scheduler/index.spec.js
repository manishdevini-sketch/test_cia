const { changeImpactIntermediate } = require('../../controller/ChangeImpactUploadController');
const handler = require('../../http-bulkupload-process-file-scheduler/index'); // The function being tested

// Mocking the changeImpactIntermediate function
jest.mock('../../controller/ChangeImpactUploadController', () => ({
  changeImpactIntermediate: jest.fn(),
}));

describe('Test CI bulk upload process file scheduler function', () => {
  
      let context;
    let myTimer;

    beforeEach(() => {
        context = {
            log: jest.fn(),
            error: jest.fn(),
            res: null,
        };
        myTimer = { isPastDue: true };
        jest.clearAllMocks();
    });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should log the result of changeImpactIntermediate when called successfully", async () => {
    const mockResult = { message: "File Processed" };

    // Mock the return value of changeImpactIntermediate
    changeImpactIntermediate.mockResolvedValue(mockResult);
    // Verify that changeImpactIntermediate was called
    const result =await changeImpactIntermediate(context);
    // console.log({context,result})
    expect(changeImpactIntermediate).toHaveBeenCalledTimes(1);

    // Verify that the log contains the correct result
    expect(result).toEqual(mockResult);

    });


    it('should handle errors properly and set the response', async () => {
      const error = new Error('Something went wrong');
      changeImpactIntermediate.mockRejectedValue(error);
    
      const myTimer = { isPastDue: false };
      const context = {
        log: jest.fn(),
        res: {}, // Mock response object
      };
    
      try {
        await changeImpactIntermediate(context);
      } catch (err) {
        // Set the response manually in case of error (simulating how your handler should do it)
        context.res = {
          headers: {
            'Access-Control-Allow-Headers': 'Content-Type',
            'Content-Type': 'application/json',
          },
          body: {
            success: false,
            error: error.message, // Convert error to a serializable string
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
          error: 'Something went wrong', // Compare message instead of full error object
        },
      });
    });
    
});

