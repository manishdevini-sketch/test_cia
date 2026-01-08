const mssqlDB = require('../../config/mssqldatabase');
const updateStatusController = require('../../controller/UpdateStatusForFileProcessingTable');

jest.mock('../../config/mssqldatabase');

describe('UpdateStatusForFileProcessingTable Controller', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should update the status successfully', async () => {
        const mockResult = { rowsAffected: [1] };
        mssqlDB.executeQuery.mockResolvedValue(mockResult);

        const result = await updateStatusController.updateStatus();

        expect(mssqlDB.executeQuery).toHaveBeenCalledWith(
            `update CIFileProcessingDetail set status='Failed',ModifiedOn = GETDATE() where modifiedOn < DATEADD(HOUR, -1, GETDATE()) and status not in ('Failed', 'Seen','Completed')`
        );
        expect(result).toEqual(mockResult);
    });

    it('should throw an error if the query fails', async () => {
        const mockError = new Error('Database query failed');
        mssqlDB.executeQuery.mockRejectedValue(mockError);

        await expect(updateStatusController.updateStatus()).rejects.toThrow('Database query failed');
        expect(mssqlDB.executeQuery).toHaveBeenCalledWith(
            `update CIFileProcessingDetail set status='Failed',ModifiedOn = GETDATE() where modifiedOn < DATEADD(HOUR, -1, GETDATE()) and status not in ('Failed', 'Seen','Completed')`
        );
    });

    it('should log success message when query executes successfully', async () => {
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        const mockResult = { rowsAffected: [1] };
        mssqlDB.executeQuery.mockResolvedValue(mockResult);

        await updateStatusController.updateStatus();

        expect(consoleSpy).toHaveBeenCalledWith('Stored Procedure executed successfully:');
        consoleSpy.mockRestore();
    });

    it('should log error message when query execution fails', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
        const mockError = new Error('Database query failed');
        mssqlDB.executeQuery.mockRejectedValue(mockError);

        await expect(updateStatusController.updateStatus()).rejects.toThrow();
        expect(consoleSpy).toHaveBeenCalledWith('Error executing stored procedure:', mockError);
        consoleSpy.mockRestore();
    });
});
