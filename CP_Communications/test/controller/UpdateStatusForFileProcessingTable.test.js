const { updateStatus } = require('../../controller/UpdateStatusForFileProcessingTable');
const mssqlDB = require('../../config/mssqldatabase');

jest.mock('../../config/mssqldatabase');
    describe('updateStatus', () => {
        let mockRequest;

        beforeEach(() => {
            mockRequest = {
                execute: jest.fn()
            };
            mssqlDB.getRequest = jest.fn().mockResolvedValue(mockRequest);
        });

        afterEach(() => {
            jest.clearAllMocks();
        });

        it('should execute the query and return the result', async () => {
            const mockResult = { rowsAffected: [1] };
            mockRequest.execute.mockResolvedValue(mockResult);

            const result = await updateStatus();

            expect(mssqlDB.getRequest).toHaveBeenCalledTimes(1);
            expect(mockRequest.execute).toHaveBeenCalledWith(
                `update fileprocessingdetail set status='Failed', ModifiedOn = GETDATE() where modifiedOn > DATEADD(HOUR, -1, GETDATE()) and status not in ('Failed', 'Seen','Completed')`
            );
            expect(result).toEqual(mockResult);
        });

        it('should throw an error if the query execution fails', async () => {
            const mockError = new Error('Database error');
            mockRequest.execute.mockRejectedValue(mockError);

            await expect(updateStatus()).rejects.toThrow('Database error');

            expect(mssqlDB.getRequest).toHaveBeenCalledTimes(1);
            expect(mockRequest.execute).toHaveBeenCalledTimes(1);
        });

        it('should log success message when query executes successfully', async () => {
            const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
            const mockResult = { rowsAffected: [1] };
            mockRequest.execute.mockResolvedValue(mockResult);

            await updateStatus();

            expect(consoleLogSpy).toHaveBeenCalledWith('Stored Procedure executed successfully:');
            consoleLogSpy.mockRestore();
        });

        it('should log error message when query execution fails', async () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
            const mockError = new Error('Database error');
            mockRequest.execute.mockRejectedValue(mockError);

            await expect(updateStatus()).rejects.toThrow('Database error');

            expect(consoleErrorSpy).toHaveBeenCalledWith('Error executing stored procedure:', mockError);
            consoleErrorSpy.mockRestore();
        });
    });
