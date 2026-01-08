const { deleteProcessedIntermediateComms } = require("../../controller/DeleteProcessedCommsController.js");
const timerFunction = require("../../timer-delete-processed-comms/index.js");

jest.mock("../../controller/DeleteProcessedCommsController");

describe('Azure Function Timer Trigger', () => {
  let context;
  let deleteIntermediateCommsTimer;

  beforeEach(() => {
    context = {
      log: jest.fn(),
    };

    deleteIntermediateCommsTimer = {
      isPastDue: false, 
    };
  });

  it('should log success and call deleteProcessedIntermediateComms when executed', async () => {
    deleteProcessedIntermediateComms.mockResolvedValueOnce();

    await timerFunction(context, deleteIntermediateCommsTimer);

    expect(context.log).toHaveBeenCalledWith('Attempting to delete processed intermediate communications...');
    expect(context.log).toHaveBeenCalledWith('timer-delete-processed-comms timer trigger function ran successfully!', expect.any(String));
    
    expect(deleteProcessedIntermediateComms).toHaveBeenCalledTimes(1);
  });

  it('should log that the process was interrupted if deleteIntermediateCommsTimer is past due', async () => {
    deleteProcessedIntermediateComms.mockResolvedValueOnce();

    deleteIntermediateCommsTimer.isPastDue = true;

    await timerFunction(context, deleteIntermediateCommsTimer);

    expect(context.log).toHaveBeenCalledWith('Delete ProcessedIntermediateComms is Interrupted!');
  });

  it('should handle errors gracefully', async () => {
    deleteProcessedIntermediateComms.mockRejectedValueOnce(new Error('Test error'));

    await timerFunction(context, deleteIntermediateCommsTimer);

    expect(context.log).toHaveBeenCalledWith('An unexpected error occurred:', expect.any(Error));
  });
});
