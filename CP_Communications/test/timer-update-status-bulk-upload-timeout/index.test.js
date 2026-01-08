
const { updateStatus } = require("../../controller/UpdateStatusForFileProcessingTable");
const timerFunction = require("../../Timer-update-status-bulk-upload-timeout/index.js");

jest.mock("../../controller/UpdateStatusForFileProcessingTable")

 

  describe('Azure Function Timer Trigger - Timer-update-status-bulk-upload-timeout', () => {
    let context;
    let bulkuploadUpdateStatusForTimeout;

    beforeEach(() => {
      context = {
        log: jest.fn(),
      };

      bulkuploadUpdateStatusForTimeout = {
        isPastDue: false,
      };
    });

    it('should log success and call updateStatus when executed', async () => {
      updateStatus.mockResolvedValueOnce();

      await timerFunction(context, bulkuploadUpdateStatusForTimeout);

      expect(context.log).toHaveBeenCalledWith(expect.stringMatching(/Current timestamp: .*/));
      expect(context.log).toHaveBeenCalledWith(' timer bulkuploadUpdateStatusForTimeout trigger function ran successfully!', expect.any(String));
      expect(updateStatus).toHaveBeenCalledTimes(1);
      expect(updateStatus).toHaveBeenCalledWith(context);
    });

    it('should log that the process was interrupted if bulkuploadUpdateStatusForTimeout is past due', async () => {
      updateStatus.mockResolvedValueOnce();

      bulkuploadUpdateStatusForTimeout.isPastDue = true;

      await timerFunction(context, bulkuploadUpdateStatusForTimeout);

      expect(context.log).toHaveBeenCalledWith('Timer bulkuploadUpdateStatusForTimeout is Interrupted!');
    });

    it('should handle errors gracefully', async () => {
      updateStatus.mockRejectedValueOnce(new Error('Test error'));

      await timerFunction(context, bulkuploadUpdateStatusForTimeout);

      expect(context.log).toHaveBeenCalledWith('An unexpected error occurred in bulkuploadUpdateStatusForTimeout:', expect.any(Error));
    });
  });
