
jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn(),
  executeQuery: jest.fn(),
}));

const { deleteProcessedIntermediateChangeImpact } = require("../../controller/DeleteProcessedChangeImpactController.js");
const timerFunction = require("../../timer-delete-processed-changeimpact/index.js");

jest.mock("../../controller/DeleteProcessedChangeImpactController");

describe('Azure Function Timer Trigger(deleteIntermediateCITimer)', () => {
  let context;
  let deleteIntermediateCITimer;

  beforeEach(() => {
    context = {
      log: jest.fn(),
    };

    deleteIntermediateCITimer = {
      isPastDue: false, 
    };
  });

  it('should log success and call deleteProcessedIntermediateChangeImpact when executed', async () => {
    deleteProcessedIntermediateChangeImpact.mockResolvedValueOnce();

    await timerFunction(context, deleteIntermediateCITimer);

    expect(context.log).toHaveBeenCalledWith('Attempting to delete processed intermediate change impact...');
    expect(context.log).toHaveBeenCalledWith('timer-delete-processed-changeimpact timer trigger function ran successfully!', expect.any(String));
    
    expect(deleteProcessedIntermediateChangeImpact).toHaveBeenCalledTimes(1);
  });

  it('should log that the process was interrupted if deleteIntermediateCITimer is past due', async () => {
    deleteProcessedIntermediateChangeImpact.mockResolvedValueOnce();

    deleteIntermediateCITimer.isPastDue = true;

    await timerFunction(context, deleteIntermediateCITimer);

    expect(context.log).toHaveBeenCalledWith('Delete deleteProcessedIntermediateChangeImpact is Interrupted!');
  });

  it('should handle errors gracefully', async () => {
    deleteProcessedIntermediateChangeImpact.mockRejectedValueOnce(new Error('Test error'));

    await timerFunction(context, deleteIntermediateCITimer);

    expect(context.log).toHaveBeenCalledWith('An unexpected error occurred:', expect.any(Error));
  });
});
