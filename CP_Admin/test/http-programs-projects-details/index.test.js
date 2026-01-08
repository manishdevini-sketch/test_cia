const { readGuard, InternalError, InvalidParamError, BadRequestError } = require('@cp/common');
const { getProgramsProjects } = require('../../controller/GetProgramsProjectsController');
const azureController = require('../../http-programs-projects-details/index');
const { invalid } = require('joi');

const clientId = 'f4fd66b3-7590-4d28-bfac-d0b505292a4d';

jest.mock('../../config/database', () => require('../../config/mockSequelize'));

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com';
  }),
  clientRecordGuard: jest.fn(() => jest.fn()),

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
      const { error } = schema.validate(req.query);
      if (error) {
        options.transformErrorMessage(JSON.stringify(error));
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

jest.mock('../../controller/GetProgramsProjectsController', () => ({
    getProgramsProjects: jest.fn(),
  }))

describe('Test Case for program projects details', () => {
  let context;
  let req;

  beforeEach(() => {
    req = { query: { clientId } };
    context = {
      roles: ['Program_Editor_Access'],
      userInfoUId: '80455f40-9b26-4705-a189-0218e6051730',
      clientId: 'f4fd66b3-7590-4d28-bfac-d0b505292a4d',
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req,
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Success Scenario', async () => {
    getProgramsProjects.mockResolvedValue([
        {
          id: 'B5F06DB4-F68B-4619-B5D2-DFCEA4B8577B',
          title: 'Program 1',
          description: 'Test',
          modifiedOn: '2024-05-16T01:38:44.050',
          createdOn: '2024-05-16T01:38:44.050',
          status: 'Completed',
          percentCompleted: 100,
          ciCount: 0,
          commsCount: 0,
          sgCount: 0,
          totalProject: 1,
          projects: [
            {
              id: 'ABC1A9E4-1BD6-481A-BA62-1C2B8C751750',
              name: 'cotidie',
              status: 'Completed',
              createdOn: '2024-06-26T20:09:15.033',
              modifiedOn: '2024-06-26T20:09:15.033',
              description:
                'Acidus spiritus cariosus desparatus comburo amicitia coruscus tibi demum ipsa. Subito demonstro sufficio curo. Coniuratio verbera cursus alius crapula cresco verumtamen ago.',
              percentCompleted: 100,
              ciCount: 0,
              commsCount: 0,
              sgCount: 0,
            },
          ],
        },
      ],)
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  });

  it('Invalid Param Scenario', async () => {
    req.query.clientId = 12;

    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it('Bad Request Error: No Query Parameters', async () => {
    req.query = {};

    await expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });


});
