const {
  CustomError,
  HttpStatusCodes,
  InternalError,
  InvalidParamError,
} = require('@cp/common');
const azureController = require('../../http-file-upload-post');
const {
  addFileDetails,
} = require('../../controller/ChangeImpactFileUploadController');
const { BadRequestError } = require('@cp/common/src/errors');

jest.mock('../../controller/ChangeImpactFileUploadController', () => ({
  addFileDetails: jest.fn(),
}));

jest.mock('../../config/database', () => require('../mock-sequelize'));

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com';
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(),
  retrieveClientUIdFromProjectUId: jest.fn(),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
}));

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(req.body);
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

describe('http-file-upload-post', () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      userInfoUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      res: {},
    };
    req = {
      body: {
        fileName: 'abc.csv',
        clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
        projectId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('success scenario', async () => {
    await azureController(context, req);
    expect(context.res.body).toEqual({ success: true });
  });

  it('failure scenario', async () => {
    addFileDetails.mockRejectedValue({
      status: HttpStatusCodes.UNPROCESSABLE_ENTITY,
      statusCode: HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: {
        error: HttpStatusCodes.UNPROCESSABLE_ENTITY,
      },
    });

    try {
      await azureController(context, req);
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.UNPROCESSABLE_ENTITY);
    }
  });
  it('failure scenario - forbidden', async () => {
    addFileDetails.mockRejectedValue({
      status: HttpStatusCodes.FORBIDDEN,
      statusCode: HttpStatusCodes.FORBIDDEN,
      body: {
        error: HttpStatusCodes.FORBIDDEN,
      },
    });

    try {
      await azureController(context, req);
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.FORBIDDEN);
    }
  });

  it('file not found error', async () => {
    addFileDetails.mockRejectedValue({
      statusCode: HttpStatusCodes.NOT_FOUND,
    });
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it('internal server error', async () => {
    addFileDetails.mockRejectedValue({
      statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR,
    });
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it('schema validation - missing fileName', async () => {
    req.body.fileName = null;
    await expect(azureController(context, req)).rejects.toThrow(
      InvalidParamError
    );
  });

  it('schema validation - missing clientId', async () => {
    req.body.clientId = null;
    await expect(azureController(context, req)).rejects.toThrow(
      InvalidParamError
    );
  });

  it('schema validation - missing projectId', async () => {
    req.body.projectId = null;
    await expect(azureController(context, req)).rejects.toThrow(
      InvalidParamError
    );
  });

  it('schema validation - invalid key', async () => {
    req.body = {
      fileName: 'abc.csv',
      clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      project: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
    };
    await expect(azureController(context, req)).rejects.toThrow(
      BadRequestError
    );
  });

  it('schema validation - invalid file type', async () => {
    req.body.fileName = 'abc.txt';
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });
});
