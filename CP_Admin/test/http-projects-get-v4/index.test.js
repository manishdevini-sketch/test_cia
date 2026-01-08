jest.mock('../../controller/ProgramProjectController', () => ({
    getProjectsByProgramV2: jest.fn(),
  }));
  
  jest.mock('../../controller/ProjectRiskController', () => ({
    getProjectRiskProfileTesting: jest.fn(),
  }));
  
  jest.mock('../../config/database', () => ({})); 
  jest.mock('../../redis', () => ({ redis: {} }));
  
  jest.mock('@cp/common', () => {
    const actual = jest.requireActual('@cp/common');
    return {
      ...actual,
      middleware: jest.fn((middlewares, handler) => async (ctx, req) => {
        for (const m of middlewares) await m(ctx, req);
        await handler(ctx, req);
      }),
      routeGuard: jest.fn(() => jest.fn()),
      readGuard: jest.fn(() => jest.fn()),
      clientRecordGuard: jest.fn(() => jest.fn()),
      retrieveClientUIdFromProgramUId: jest.fn(() => 'mock-client-id'),
    };
  });
  
  jest.mock('@senacor/azure-function-middleware', () => ({
    requestValidation: jest.fn((schema, opts) => async (ctx, req) => {
      const { error } = schema.validate(req.query);
      if (error) {
        if (error.message.includes('must be a valid GUID')) {
          throw new (require('@cp/common')).InvalidParamError(error.message);
        }
        throw new (require('@cp/common/src/errors')).BadRequestError(error.message);
      }
      opts.extractValidationContentFromRequest(ctx, req);
    }),
  }));
  

  const azureController = require('../../http-projects-get-v4/index.js');
const {
  getProjectsByProgramV2,
} = require('../../controller/ProgramProjectController');
const {
  getProjectRiskProfileTesting,
} = require('../../controller/ProjectRiskController');
const { InternalError, CustomError, InvalidParamError } = require('@cp/common');

describe('http-projects-get-v4', () => {
  let context, req;

  beforeEach(() => {
    context = {
      res: { headers: {} },
      roles: [],
    };
    req = {
      query: {
        programId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
    };
    jest.clearAllMocks();
  });

  it('should call getProjectRiskProfileTesting for users with program/project roles', async () => {
    context.roles = ['Project_Viewer_Access'];
    const result = [{ risk: 'high' }];
    getProjectRiskProfileTesting.mockResolvedValue(result);

    await azureController(context, req);

    expect(getProjectRiskProfileTesting).toHaveBeenCalledWith(req.query.programId, context);
    expect(context.res.body).toEqual({
      success: true,
      data: result,
    });
  });

  it('should throw InternalError when getProjectsByProgramV2 throws and no status is set', async () => {
    context.roles = ['Some_Other_Role']; 
  
    
    const error = new Error('Unexpected internal failure');
    getProjectsByProgramV2.mockRejectedValue(error); 
  
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
  

  it('should throw InvalidParamError for invalid UUID', async () => {
    req.query.programId = 'not-a-uuid';
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it('should throw BadRequestError if programId is missing', async () => {
    delete req.query.programId;
    await expect(azureController(context, req)).rejects.toThrow(/"programId" is required/);
  });

  it('should throw CustomError when service throws with .status', async () => {
    context.roles = ['Program_Viewer_Access'];
    const err = new Error('Expected');
    err.status = 422;

    getProjectRiskProfileTesting.mockRejectedValue(err);
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it('should throw InternalError for unknown exceptions', async () => {
    context.roles = ['Other_Role'];
    getProjectsByProgramV2.mockRejectedValue(new Error('Unexpected'));

    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it('should throw InternalError when an unknown error is thrown without status', async () => {
    context.roles = ['Some_Role_Without_Special_Access'];
  
    const unexpectedError = new Error('DB connection lost');
    getProjectsByProgramV2.mockRejectedValue(unexpectedError);
  
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
  

});
