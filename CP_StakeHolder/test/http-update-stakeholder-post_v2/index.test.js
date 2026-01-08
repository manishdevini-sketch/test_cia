jest.mock('../../services/stakeholder.service', () => ({
  updateStakeholderV2: jest.fn(),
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
const { TypeError } = require('@cp/common')

const axios = require('axios')
jest.mock('axios', () => ({
  default: {
    create: jest.fn(() => ({
      post: jest.fn(() => Promise.resolve()),
      patch: jest.fn(() => Promise.resolve()),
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
    patch: jest.fn(() => Promise.resolve()),

  })),

}))
jest.mock('@cp/common/src/auth-utils/retrieve-client-id', () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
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
        projectId: req.params.projectId,
        level04Id: req.params.level04Id,
        body: req.body,
      })
      if (error) {
        options.transformErrorMessage(
          error.details[0].type === 'array.base'
            ? error.details[0].message
            : [error]
        )
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

const invalidateSHTableCacheModule = require('../../utils/invalidate-sh-table-cache.js')
jest.mock('../../utils/invalidate-sh-table-cache', () => ({
  invalidateSHTableCache: jest.fn(),
}))

const { updateStakeholderV2 } = require('../../services/stakeholder.service')
const handler = require('../../http-update-stakeholder-post_v2/index.js')
const {
  BadRequestError,
  InternalError,
  CustomError,
} = require('@cp/common/src/errors/index.js')
describe('http-update-stakeholder-post_v2', () => {
  let context
  let req
  beforeEach(() => {
    req = {
      params: {
        projectId: '59ca82fc-88a3-4987-b265-540d0342ad60',
        level04Id: '44ca82fc-88a3-4987-b265-540d0342ad60',
      },
      body: {
        level04Group: 'Testing',
        level03Ids: [
          'c518c4bd-f512-4b3f-bfed-5e1a9a91045a',
          '218b5777-3a7a-4bdc-936a-41173ac896b5',
        ],
        personaGroup: ['personas1'],
        description: 'description of describing things',
        motivations: 'test motivations for testing',
        barriers: 'test barriers for barriers',
        noOfEmployees: '[11-50]',
        locations: {
          level1Ids: [
            '16ddff97-17cb-4d1c-b640-87eb1ab25ab5',
            'bb5bb089-b450-4ebc-bb8c-f1f2789767c5',
          ],
          level2Ids: [
            'FDE62736-8F41-4A4B-AEFF-BF18BC358EA2',
            'EB57DF36-DFFA-42E3-922B-715423F72004',
            '9CF45307-48E3-4F58-BF8C-BBBE739B3236',
          ],
          level3Ids: [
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

  it('should return status code 200', async () => {
    const invalidateTableCacheSpy = jest
      .spyOn(invalidateSHTableCacheModule, 'invalidateSHTableCache')
      .mockResolvedValue()
    let response = [
      [
        {
          Output_JSON:
            '[{"clientUuid": "myClientId", "level04Group": "Testing 3/1", "level03Ids":["c518c4bd-f512-4b3f-bfed-5e1a9a91045a","218b5777-3a7a-4bdc-936a-41173ac896b5"],"personaGroup": ["personas1"],"description":"description of describing things", "motivations":"test motivations for testing", "barriers":"test barriers for barriers", "noOfEmployees":"[11-50]", "locations":{"level1Ids":["16ddff97-17cb-4d1c-b640-87eb1ab25ab5"], "level2Ids": ["FDE62736-8F41-4A4B-AEFF-BF18BC358EA2","EB57DF36-DFFA-42E3-922B-715423F72004","9CF45307-48E3-4F58-BF8C-BBBE739B3236"],"level3Ids": ["AFCAD3AC-7159-4B11-98A5-8D78B93B4AD0","408FB9E0-38D6-44B8-A5F0-19DAC4C76D41","2ECD4CE8-049B-4C03-9511-4511DE444956","282682D6-11C2-4673-93CD-75FF557F5233"]},"influence":"Medium","involvement":"High","tgpsLink": "https://changeplatform-dev.accenture.com/","tgpsMapZone": "High Performance"}]',
        },
      ],
    ]
    updateStakeholderV2.mockResolvedValue(response)

    axios.create.mockReturnValue({
      patch: jest.fn().mockResolvedValue({}),
    })

    await handler(context, req)

    expect(invalidateTableCacheSpy).toHaveBeenCalled()
    expect(context.res.status).toEqual(200)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
  })

  it('should return Data Insertion failed', async () => {
    let response = [
      [
        {
          Output_JSON:
            '[{ "OutputCode": "0", "OutputMessage": "Data Insertion failed" }]',
        },
      ],
    ]
    updateStakeholderV2.mockResolvedValue(response)

    await handler(context, req)
    expect(context.res.status).toEqual(200)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body.data.message).toEqual('Data Insertion failed')
  })

  it('should return status code 422 Incorrect Data Type', async () => {
    req.body = {
      level04Group: 'Testing',
      level03Ids: 222,
      description: 'description of describing things',
      motivations: 'test motivations for testing',
      noOfEmployees: '[11-50]',
      locations: {
        level1Ids: [
          '16ddff97-17cb-4d1c-b640-87eb1ab25ab5',
          'bb5bb089-b450-4ebc-bb8c-f1f2789767c5',
        ],
        level2Ids: null,
        level3Ids: null,
      },
      influence: 'Medium',
      involvement: 'High',
    }
    await expect(handler(context, req)).rejects.toThrow(TypeError)
  })

  it('should return invalid ProjectUId', async () => {
    let response = [
      [
        {
          Output_JSON:
            '[{"success": "false", "data": {"message": "ProjectUId is not valid"}}]',
        },
      ],
    ]

    updateStakeholderV2.mockResolvedValue(response)

    await handler(context, req)
    expect(context.res.status).toEqual(200)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
  })

  it('should return invalid Location1UId', async () => {
    delete req.body.locations.level1Ids

    //await handler(context, req);
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return 422 error', async () => {
    let response = [
      [
        {
          error: '[{ "status": "422", "message": "Data Insertion failed" }]',
        },
      ],
    ]
    updateStakeholderV2.mockResolvedValue(response)

    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return 500 error', async () => {
    const invalidateTableCacheSpy = jest
      .spyOn(invalidateSHTableCacheModule, 'invalidateSHTableCache')
      .mockResolvedValue()
    let response = [
      [
        {
          error: '[{ "status": "500", "message": "Data Insertion failed" }]',
        },
      ],
    ]
    updateStakeholderV2.mockResolvedValue(response)

    await expect(handler(context, req)).rejects.toThrow(CustomError)
    expect(invalidateTableCacheSpy).not.toHaveBeenCalled()
  })

  it('should return error - Persona length < 255', async () => {
    req.body.personaGroup = [
      'According to research by Miller, Newman, and Friedman, "the average length of a function word was 3.13 letters; for a content word the average was 6.47 letters." To get the estimates above, we assumed that words in sentences range from 4-7 letters. We also assumed that sentences have 15-20',
    ]
    let response = [
      [
        {
          Output_JSON:
            '[{"level04Group": "Testing 3/1", "level03Ids":["c518c4bd-f512-4b3f-bfed-5e1a9a91045a","218b5777-3a7a-4bdc-936a-41173ac896b5"],"persona": ["Persona1"],"description":"description of describing things", "motivations":"test motivations for testing", "barriers":"test barriers for barriers", "noOfEmployees":"[11-50]", "locations":{"level1":["16ddff97-17cb-4d1c-b640-87eb1ab25ab5"], "level2": ["FDE62736-8F41-4A4B-AEFF-BF18BC358EA2","EB57DF36-DFFA-42E3-922B-715423F72004","9CF45307-48E3-4F58-BF8C-BBBE739B3236"],"level3": ["AFCAD3AC-7159-4B11-98A5-8D78B93B4AD0","408FB9E0-38D6-44B8-A5F0-19DAC4C76D41","2ECD4CE8-049B-4C03-9511-4511DE444956","282682D6-11C2-4673-93CD-75FF557F5233"]},"influence":"Medium","involvement":"High","tgpsLink": "https://changeplatform-dev.accenture.com/","tgpsMapZone": "High Performance"}]',
        },
      ],
    ]
    updateStakeholderV2.mockResolvedValue(response)
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return CustomError if level04Group have invalid characters', async () => {
    req.body.level04Group = '😀'
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return CustomError if motivations having invalid characters', async () => {
    req.body.motivations = '😀'
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return CustomError if barriers having invalid characters', async () => {
    req.body.barriers = '😀'
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return CustomError if description have invalid characters ', async () => {
    req.body.description = '😀'
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return CustomError if locations level3Ids is  [] ', async () => {
    req.body.locations.level3Ids = []
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return CustomError if locations level2Ids is  [] ', async () => {
    req.body.locations.level2Ids = []
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return CustomError if locations level1Ids is  [] ', async () => {
    req.body.locations.level1Ids = []
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return error - Persona length > 255', async () => {
    req.body.personaGroup = [
      'According to research by Miller, Newman, and Friedman, "the average length of a function word was 3.13 letters; for a content word the average was 6.47 letters." To get the estimates above, we assumed that words in sentences range from 4-7 letters. We also assumed that sentences have 15-20, According to research by Miller, Newman, and Friedman, "the average length of a function word was 3.13 letters; for a content word the average was 6.47 letters." To get the estimates above, we assumed that words in sentences range from 4-7 letters. We also assumed that sentences have 15-20, According to research by Miller, Newman, and Friedman, "the average length of a function word was 3.13 letters; for a content word the average was 6.47 letters." To get the estimates above, we assumed that words in sentences range from 4-7 letters. We also assumed that sentences have 15-20',
    ]
    let response = [
      [
        {
          Output_JSON:
            '[{"level04Group": "Testing 3/1", "level03Ids":["c518c4bd-f512-4b3f-bfed-5e1a9a91045a","218b5777-3a7a-4bdc-936a-41173ac896b5"],"persona": ["Persona1"],"description":"description of describing things", "motivations":"test motivations for testing", "barriers":"test barriers for barriers", "noOfEmployees":"[11-50]", "locations":{"level1":["16ddff97-17cb-4d1c-b640-87eb1ab25ab5"], "level2": ["FDE62736-8F41-4A4B-AEFF-BF18BC358EA2","EB57DF36-DFFA-42E3-922B-715423F72004","9CF45307-48E3-4F58-BF8C-BBBE739B3236"],"level3": ["AFCAD3AC-7159-4B11-98A5-8D78B93B4AD0","408FB9E0-38D6-44B8-A5F0-19DAC4C76D41","2ECD4CE8-049B-4C03-9511-4511DE444956","282682D6-11C2-4673-93CD-75FF557F5233"]},"influence":"Medium","involvement":"High","tgpsLink": "https://changeplatform-dev.accenture.com/","tgpsMapZone": "High Performance"}]',
        },
      ],
    ]
    updateStakeholderV2.mockResolvedValue(response)
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return error - Persona characters check', async () => {
    req.body.personaGroup = ['😀', 'test3']
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return error - Persona alphanumeric check', async () => {
    req.body.personaGroup = ['😀', 'test3']
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return Bad Request', async () => {
    req.body.id = '3'
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('ID not exist, error handling', async () => {
    let error = new Error('Internal Error Occured')
    error.status = 500
    updateStakeholderV2.mockRejectedValue(error)
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block Error Handling', async () => {
    updateStakeholderV2.mockResolvedValue(null)
    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })

  it('should handle axios errors', async () => {
    const result = [
      [
        {
          Output_JSON: JSON.stringify([
            {
              OutputMessage: 'Success',
              clientUuid: 'client-123',
              stakeholderGroupName: 'group-123',
              stakeholderId: 'stakeholder-123',
            },
          ]),
        },
      ],
    ]
    updateStakeholderV2.mockResolvedValue(result)

    axios.create.mockReturnValue({
      patch: jest.fn().mockRejectedValue({ message: 'ETIMEDOUT' }),
    })

    await handler(context, req)

    expect(context.res).toEqual({
      status: 200,
      body: {
        success: true,
        data: {
          message: 'Success',
        },
      },
    })
  })

  it('should return error - level04Group field have white spaces', async () => {
    req.body.level04Group = 'test\ntest\ttest\rtest\n\ntest\t\ttest'
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return error - persona field have white spaces', async () => {
    req.body.personaGroup = ['test\ntest\ttest\rtest\n\ntest\t\ttest']
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })

  it('should return CustomError for location 2 null and location 3 with value', async () => {
    req.body.locations.level02Ids = null
    await expect(handler(context, req)).rejects.toThrow(CustomError)
  })
})
