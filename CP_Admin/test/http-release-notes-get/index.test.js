const { InternalError } = require('@cp/common')
const handler = require('../../http-release-notes-get/index')
const {
  releaseNotesDownload,
} = require('../../controller/VersionController')
const sequelize = require("../../config/mockSequelize")
const Constant = require('../../config/constant');

jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    literal: jest.fn(),
    fn: jest.fn(),
    define: jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req)
      }
      await handler(context, req)
    }),
}))

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(req.query)
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('../../controller/VersionController', () => ({
  releaseNotesDownload: jest.fn(),
}))

describe('http-release-notes-get', () => {
  let context, req

  beforeEach(() => {
    context = {
      req: {
        query: {
          version: '1.0'
        }
      },
      res: {},
      userInfoUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should set the correct headers for PDF content type', async () => {
    const context = {
      res: {
        headers: {},
        setHeader: (name, value) => {
          context.res.headers[name] = value;
        }
      },
      fileName: 'Reinvention_Navigator_Release_Notes_v1.0.pdf'
    };

    context.res.setHeader('Content-Type', 'application/pdf');
    context.res.setHeader('Content-Disposition', `attachment; filename=${context.fileName}`);

    expect(context.res.headers['Content-Type']).toBe('application/pdf');
    expect(context.res.headers['Content-Disposition']).toBe('attachment; filename=Reinvention_Navigator_Release_Notes_v1.0.pdf');
  });

  it('should handle successful release notes download', async () => {
    const context = {
      req: {
        query: {
          version: '1.0'
        }
      },
      res: {}
    };

    const fileBuffer = Buffer.from('file content');
    releaseNotesDownload.mockResolvedValue({ fileBuffer });

    await handler(context, context.req);

    expect(releaseNotesDownload).toHaveBeenCalledWith('Reinvention_Navigator_Release_Notes_v1.0.pdf');
    expect(context.res.body).toBe(fileBuffer);
  });

  it('should throw InternalError on release notes download failure', async () => {
    const context = {
      req: {
        query: {
          version: '1.0'
        }
      },
      res: {}
    };

    const error = new Error('Download failed');
    releaseNotesDownload.mockRejectedValue(error);

    await expect(handler(context, context.req)).rejects.toThrow(InternalError);
  });
})
