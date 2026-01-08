const { invalidateCommTemplateDownloadCache } = require ("../../utils/invalidate-comm-template-download-cache");
const { redis } = require("../../redis");
const { after } = require("lodash");

const context = {
    log: { error: jest.fn() },
};
const clientId = 'myClientId';
const projectId = 'myProjectId';

describe('invalidateCommTemplateDownloadCache', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should delete both project and program keys in redis', async () => {
    const redisDelSpy = jest.spyOn(redis, 'del').mockResolvedValue();

    let error
    try{
      await invalidateCommTemplateDownloadCache(context, clientId, projectId);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(redisDelSpy).toHaveBeenCalledWith([
      `CommunicationDownloadController:templateExport:clientUId:${clientId.toUpperCase()}:projectUId:${projectId.toUpperCase()}`
    ]);
  });

  it('should silently error when redis del throws an error', async () => {
    jest.spyOn(redis, 'del').mockRejectedValue(new Error('Redis error'))
    const contextLogErrorSpy = jest.spyOn(context.log, 'error');
    let error
    try{
      await invalidateCommTemplateDownloadCache(context, clientId, projectId);
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined();
    expect(contextLogErrorSpy).toHaveBeenCalled();
  });
});