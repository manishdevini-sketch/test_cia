
jest.mock('../../config/mssqldatabase', () => ({
  getRequest: jest.fn(),
}));

const { deleteProcessedIntermediateChangeImpact } = require('../../controller/DeleteProcessedChangeImpactController');
const mssqlDB = require('../../config/mssqldatabase');

jest.mock('../../config/mssqldatabase');

describe('deleteProcessedIntermediateChangeImpact', () => {
    let mockRequest;

    beforeEach(() => {
        jest.clearAllMocks();

        mockRequest = {
            execute: jest.fn(),
        };

        mssqlDB.getRequest.mockResolvedValue(mockRequest);
    });

    it('should execute the stored procedure and return the result', async () => {
        const mockResult = { recordset: [], rowsAffected: [1] };

        mockRequest.execute.mockResolvedValue(mockResult);

        const context = {};
        const result = await deleteProcessedIntermediateChangeImpact(context);

        expect(mssqlDB.getRequest).toHaveBeenCalledTimes(1);

        expect(mockRequest.execute).toHaveBeenCalled();

        expect(result).toEqual(mockResult);
    });

    it('should throw an error if request.execute fails', async () => {
        const error = new Error('Execution failed');

        mockRequest.execute.mockRejectedValue(error);

        const context = {};
        await expect(deleteProcessedIntermediateChangeImpact(context)).rejects.toThrow('Execution failed');

        expect(mssqlDB.getRequest).toHaveBeenCalledTimes(1);
        expect(mockRequest.execute).toHaveBeenCalled();
    });
});
