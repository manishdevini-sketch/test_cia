
const azureController = require('../../rn-iss-sync-client-data/index')

const axios = require('axios');

jest.mock(('axios'))

describe('Test Case rn-iss-sync-client-data Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      log: jest.fn(),
      log: { error: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {}, body: {
          message: 'Client Created',
          data: [{}]
        } 
      },
    }
    req = {
      body: {},
    }
  })
  
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario', async () => {
    axios.create.mockImplementation(() => {
      return {
        post: jest.fn(() => {
          return {
            catch: jest.fn()
          }
        }),
      }
    })

    await azureController(context, req)

    expect(context.res).toHaveProperty('body')
  })

  it('Failed Scenario 2', async () => {
 
    axios.create.mockImplementation(() => {
       return {
         post: jest.fn().mockRejectedValue({response: {status: 1}})
       }
     })
 
     await azureController(context, req)
 
     expect(context.res).toHaveProperty('body')
   })

  it('Success Scenario 2', async () => {
   context.req.body.message = ''

   axios.create.mockImplementation(() => {
      return {
        patch: jest.fn(() => {
          return {
            catch: jest.fn()
          }
        }),
      }
    })

    await azureController(context, req)

    expect(context.res).toHaveProperty('body')
  })

  it('Failed Scenario', async () => {
    context.req.body.message = ''
 
    axios.create.mockImplementation(() => {
       return {
         patch: jest.fn().mockRejectedValue({response: {status: 1}})
       }
     })
 
     await azureController(context, req)
 
     expect(context.res).toHaveProperty('body')
   })
})
