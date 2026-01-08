
jest.mock('../../services/stakeholder.service', () => ({
  createStakeholder: jest.fn(),
}))
jest.mock('../../config/database', () => require('../../config/mockSequelize'))
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize')
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
      SELECT: 'select',
    },
    define: jest.fn(),
  }
})
jest.mock('@cp/common/src/auth-utils/retrieve-client-id', () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
}))

const axios = require('axios')
jest.mock('axios', () => ({
  default: {
    create: jest.fn(() => ({
      post: jest.fn(() => Promise.resolve()),
    })),
    interceptors: {
      request: {
        use: jest.fn((config) => {
          // Mock `use` method to simply return the config as-is
          // This simulates the "success" scenario without custom header logic
          return config;
        }),
      },
      response: {
        use: jest.fn((response) => {
          // Simply return the response as-is (successful response)
          return response;
        }),
      },
    },
  },
  create: jest.fn(() => ({
    post: jest.fn(() => Promise.resolve()),
  })),

}))
jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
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
      const { error } = schema.validate({
        projectUId: req.params.projectUId,
        level04: req.body.level04,
        level03: req.body.level03,
        description: req.body.description,
        motivations: req.body.motivations,
        barriers: req.body.barriers,
        noOfEmployees: req.body.noOfEmployees,
        influence: req.body.influence,
        involvement: req.body.involvement,
      })
      if (error) {
        options.transformErrorMessage(
          error.details[0].type === 'array.base'
            ? error.details[0].message
            : [error]
        )
      }
      if (options?.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

const invalidateSHTableCacheModule = require('../../utils/invalidate-sh-table-cache.js')
jest.mock('../../utils/invalidate-sh-table-cache', () => ({
  invalidateSHTableCache: jest.fn().mockResolvedValue('Cache invalidation successful'),
}))

const { createStakeholder } = require('../../services/stakeholder.service')
const handler = require('../../http-create-stakeholder-post/index.js')
const {
  InternalError,
  CustomError,
  BadRequestError
} = require('@cp/common/src/errors/index.js')
const InvalidParamsError = require('@cp/common/src/errors/invalid-params.js')

describe('http-create-stakeholder-post', () => {
  let context
  let req
  beforeEach(() => {
    req = {
      params: { projectUId: '59ca82fc-88a3-4987-b265-540d0342ad60' },
      body: {
        level04: 'Testing 3/1',
        level03: [
          'c518c4bd-f512-4b3f-bfed-5e1a9a91045a',
          '218b5777-3a7a-4bdc-936a-41173ac896b5',
        ],
        persona: ['Persona1'],
        description: 'description of describing things',
        motivations: 'test motivations for testing',
        barriers: 'test barriers for barriers',
        noOfEmployees: '[11-50]',
        locations: {
          level1: [
            '16ddff97-17cb-4d1c-b640-87eb1ab25ab5',
            'bb5bb089-b450-4ebc-bb8c-f1f2789767c5',
          ],
          level2: [
            'FDE62736-8F41-4A4B-AEFF-BF18BC358EA2',
            'EB57DF36-DFFA-42E3-922B-715423F72004',
            '9CF45307-48E3-4F58-BF8C-BBBE739B3236',
          ],
          level3: [
            'AFCAD3AC-7159-4B11-98A5-8D78B93B4AD0',
            '408FB9E0-38D6-44B8-A5F0-19DAC4C76D41',
            '2ECD4CE8-049B-4C03-9511-4511DE444956',
            '282682D6-11C2-4673-93CD-75FF557F5233',
          ],
        },
        influence: 'Medium',
        involvement: 'High',
      },
    }
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      req: { params: {}, query: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
      roles: ['EnterpriseAdmin_Editor_Access'],
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should return status code 200 and invalidate cache', async () => {
    const invalidateTableCacheSpy = jest
      .spyOn(invalidateSHTableCacheModule, 'invalidateSHTableCache')
      .mockResolvedValue()
    let response = [
      [
        {
          Output_JSON:
            '[{"clientUuid": "myClientId", "level04": "Testing 3/1", "level03":["c518c4bd-f512-4b3f-bfed-5e1a9a91045a","218b5777-3a7a-4bdc-936a-41173ac896b5"],"persona": ["Persona1"],"description":"description of describing things", "motivations":"test motivations for testing", "barriers":"test barriers for barriers", "noOfEmployees":"[11-50]", "locations":{"level1":["16ddff97-17cb-4d1c-b640-87eb1ab25ab5"], "level2": ["FDE62736-8F41-4A4B-AEFF-BF18BC358EA2","EB57DF36-DFFA-42E3-922B-715423F72004","9CF45307-48E3-4F58-BF8C-BBBE739B3236"],"level3": ["AFCAD3AC-7159-4B11-98A5-8D78B93B4AD0","408FB9E0-38D6-44B8-A5F0-19DAC4C76D41","2ECD4CE8-049B-4C03-9511-4511DE444956","282682D6-11C2-4673-93CD-75FF557F5233"]},"influence":"Medium","involvement":"High","tgpsLink": "https://changeplatform-dev.accenture.com/","tgpsMapZone": "High Performance"}]',
        },
      ],
    ]
    createStakeholder.mockResolvedValue(response)

    axios.create.mockReturnValue({
      post: jest.fn().mockResolvedValue({}),
    })

    await handler(context, req)

    expect(invalidateTableCacheSpy).toHaveBeenCalled()
    expect(context.res.status).toEqual(200)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
  })

  it('should return Data Insertion failed and not invalidate cached data', async () => {
    const invalidateTableCacheSpy = jest
      .spyOn(invalidateSHTableCacheModule, 'invalidateSHTableCache')
      .mockResolvedValue()
    let response = [
      [
        {
          Output_JSON:
            '[{ "OutputCode": "0", "OutputMessage": "Data Insertion failed" }]',
        },
      ],
    ]
    createStakeholder.mockResolvedValue(response)

    await handler(context, req)

    expect(invalidateTableCacheSpy).not.toHaveBeenCalled()
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', false)
    expect(context.res.body.data.message).toEqual('Data Insertion failed')
  })

  it('should return status code 422 Incorrect Data Type', async () => {
    req.body = {
      level04: 222,
      level03: ['c518c4bd-f512-4b3f-bfed-5e1a9a91045a'],
      description: 'description of describing things',
      motivations: 'test motivations for testing',
      noOfEmployees: '[11-50]',
      locations: {
        level1: [
          '16ddff97-17cb-4d1c-b640-87eb1ab25ab5',
          'bb5bb089-b450-4ebc-bb8c-f1f2789767c5',
        ],
        level2: null,
        level3: null,
      },
      influence: 'Medium',
      involvement: 'High',
    }
    await expect(handler(context, req)).rejects.toThrow(BadRequestError)
  })

  it('should return invalid ProjectUId', async () => {
    let response = [
      [
        {
          Output_JSON:
            '[{ "OutputCode": "0", "OutputMessage": "ProjectUId is not valid"}]',
        },
      ],
    ]

    createStakeholder.mockResolvedValue(response)

    await handler(context, req)
    expect(context.res.status).toEqual(200)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', false)
  })

  it('should return InvalidParamsError', async () => {
    req.body.level03 = '3'
    await expect(handler(context, req)).rejects.toThrow(InvalidParamsError)
  })

  it('ID not exist, error handling', async () => {
    let error = new Error('Internal Error Occured')
    error.status = 500
    createStakeholder.mockRejectedValue(error)
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block Error Handling', async () => {
    createStakeholder.mockResolvedValue(null)
    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })

  it('should handle axios errors for ETIMEDOUT', async () => {
    const result = [
      [
        {
          Output_JSON: JSON.stringify([
            {
              OutputCode: 1,
              OutputMessage: 'Stakeholder created',
              clientUuid: 'client-123',
              stakeholderUuid: 'stakeholder-123',
              stakeholderGroupName: 'group-123',
            },
          ]),
        },
      ],
    ]
    createStakeholder.mockResolvedValue(result)

    axios.create.mockReturnValue({
      post: jest.fn().mockRejectedValue({ message: 'ETIMEDOUT' }),
    })

    await handler(context, req)

    expect(context.res).toEqual({
      status: 200,
      body: {
        success: true,
        data: {
          message: 'Stakeholder created',
          stakeholderId: 'stakeholder-123',
        },
      },
    })
  })

  it('should handle axios errors for other errors other than ETIMEDOUT', async () => {
    const result = [
      [
        {
          Output_JSON: JSON.stringify([
            {
              OutputCode: 1,
              OutputMessage: 'Stakeholder created',
              clientUuid: 'client-123',
              stakeholderUuid: 'stakeholder-123',
              stakeholderGroupName: 'group-123',
            },
          ]),
        },
      ],
    ]
    createStakeholder.mockResolvedValue(result)

    jest.spyOn(axios, 'create').mockReturnValue({
      post: jest.fn().mockRejectedValue({
        response: { status: 404, message: 'axios error' },
      }),
    })

    await handler(context, req)

    expect(context.res).toEqual({
      status: 200,
      body: {
        success: true,
        data: {
          message: 'Stakeholder created',
          stakeholderId: 'stakeholder-123',
        },
      },
    })
  })
})
