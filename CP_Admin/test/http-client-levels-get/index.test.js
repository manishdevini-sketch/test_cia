const { tokenAuthentication,
    decodeToken
} = require('@cp/common')
const { getClientLevels } = require('../../controller/GetClientsDetailController')
const azureController = require('../../http-client-levels-get/index')

const process = require('process')
// Original value of process.env
const originalEnv = { ...process.env };

// Mocking process.env
process.env = {
    ...process.env,
    AUTHENTICATION_TOKEN_URL: 'abc',
    AUTHENTICATION_AUDIENCE_URL: 'abc',
    AUTHENTICATION_ISSUER_URL: 'abc'
};

jest.mock('../../controller/GetClientsDetailController', () => ({
    getClientLevels: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
    ...jest.requireActual('@cp/common'),
    auth: jest.fn((ctx) => {
        ctx.email = 'johndoe@cmp.com'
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
                await middleware(context, req)
            }
            await handler(context, req)
        }),
    decodeToken: jest.fn(),
    tokenAuthentication: jest.fn()
}))

jest.mock('@senacor/azure-function-middleware', () => ({
    requestValidation: jest
        .fn()
        .mockImplementation((schema, options) => async (context, req) => {
            const { error } = schema.validate({
                clientId: context.req.query.clientId,
            })

            if (error) {
                options.transformErrorMessage(JSON.stringify(error))
            }
            if (options && options.extractValidationContentFromRequest) {
                options.extractValidationContentFromRequest(context, req)
            }
        }),
}))

describe('Test Case for http-client-levels-get GET Azure Func', () => {
    let context
    let req
    beforeEach(() => {
        context = {
            log: jest.fn(),
            log: { info: jest.fn() },
            done: jest.fn(),
            res: { status: {}, body: {} },
            bindingData: {},
            req: { params: {}, query: {} },
        }
        req = { query: {}, headers: { authorization: `Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IkwxS2ZLRklfam5YYndXYzIyeFp4dzFzVUhIMCIsImtpZCI6IkwxS2ZLRklfam5YYndXYzIyeFp4dzFzVUhIMCJ9.eyJhdWQiOiJhcGk6Ly81ZTIxYTk5MC05ZjE5LTQwMTMtYmM5Mi0zNDA3M2NhYzJhNTMiLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC9mMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIvIiwiaWF0IjoxNzE1NzgzODE0LCJuYmYiOjE3MTU3ODM4MTQsImV4cCI6MTcxNTc4Nzc3NCwiYWNyIjoiMSIsImFpbyI6IkFWUUFxLzhXQUFBQW04TGp5YkIyYkdZZGtFT3d0QnU4Yy9DOStxK1pHZXZoc1VMWjdUaEgxVjdlelZ5ZU82dW9lSGk0ZW81OEtKQ0VkaDB6NUNyb21WekJqMzh6VkFnWUJKekJlaUQ5RkdTWW41Yk1QcXpuNCtZPSIsImFtciI6WyJwd2QiLCJtZmEiXSwiYXBwaWQiOiJhN2VlOGY4MS04OGU3LTRiYmQtOGQyMC1hZTU0YjFiZGNmZmYiLCJhcHBpZGFjciI6IjAiLCJmYW1pbHlfbmFtZSI6IlZpamF5a3VtYXIgR2FuZ2FsIiwiZ2l2ZW5fbmFtZSI6IlZlZW5hIiwiaXBhZGRyIjoiMTE1LjExMC4yMDMuMTI4IiwibmFtZSI6IlZpamF5a3VtYXIgR2FuZ2FsLCBWZWVuYSIsIm9pZCI6ImJlODFjMmUwLTZkOGYtNDY5Yy04ODkwLWI4MjI5MmQ5ODgwZSIsIm9ucHJlbV9zaWQiOiJTLTEtNS0yMS04NjE1Njc1MDEtNDEzMDI3MzIyLTE4MDE2NzQ1MzEtNTc0Mjg2MCIsInJoIjoiMC5BU1lBRGgwaDgxc1N3MEtHMnpJckdhWmFJcENwSVY0Wm54TkF2SkkwQnp5c0tsTW1BRFUuIiwicm9sZXMiOlsiRGVmYXVsdF9BY2Nlc3MiLCJEZXZlbG9wZXJfQWNjZXNzIl0sInNjcCI6InVzZXJfaW1wZXJzb25hdGlvbiIsInN1YiI6InJXeHBBeVR1YkgzWlpfdEdDQzlxX0h6ZTlxQXJvQlJicXhqUV9raDFScWsiLCJ0aWQiOiJmMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIiLCJ1bmlxdWVfbmFtZSI6InYudmlqYXlrdW1hci5nYW5nYWxAZHMuZGV2LmFjY2VudHVyZS5jb20iLCJ1cG4iOiJ2LnZpamF5a3VtYXIuZ2FuZ2FsQGRzLmRldi5hY2NlbnR1cmUuY29tIiwidXRpIjoiTm1fSUZvUXg1MGFpN0Y1Y0ItSXpBQSIsInZlciI6IjEuMCJ9.gOfF0DHnE3dfhu7GIJ8g4374RALnjflRtZYjLLgIDxOW2WnrraEtO94BjDrRUw-1sql5mfC0oudB6a8vnSeKnCtc3U8OU2j7qvIIA44KqmxyhRmhzL7H_diuXkdOJGKgjcRgnkOFh2uUd0DaFRZu3AxadLuctDXpQsW15UYUyYo9Es4bEoeFfjm5evS32kOlQkKgyOVLYhLXRfODPD8NBFefwfEeoNWSERKtRxbKdNASSkBE4p4ECgiC-KSut16KneKMnS3xfv9jaadhPYZgyrGK2-XZiifTHWLBhg483H5bUvURdovloWZsVH9-E1SlBNp7A2RHOrWzLlpsI0qcUw` } },
            process.env = {
                ...process.env,
                AUTHENTICATION_TOKEN_URL: 'abc',
                AUTHENTICATION_AUDIENCE_URL: 'abc',
                AUTHENTICATION_ISSUER_URL: 'abc'
            }
    })
    afterEach(() => {
        jest.clearAllMocks()
        process.env = originalEnv
    })

    it('Success Scenario', async () => {
        decodeToken.mockResolvedValue({ accessToken: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsIng1dCI6IkwxS2ZLRklfam5YYndXYzIyeFp4dzFzVUhIMCIsImtpZCI6IkwxS2ZLRklfam5YYndXYzIyeFp4dzFzVUhIMCJ9.eyJhdWQiOiJhcGk6Ly81ZTIxYTk5MC05ZjE5LTQwMTMtYmM5Mi0zNDA3M2NhYzJhNTMiLCJpc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC9mMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIvIiwiaWF0IjoxNzE1NzgzODE0LCJuYmYiOjE3MTU3ODM4MTQsImV4cCI6MTcxNTc4Nzc3NCwiYWNyIjoiMSIsImFpbyI6IkFWUUFxLzhXQUFBQW04TGp5YkIyYkdZZGtFT3d0QnU4Yy9DOStxK1pHZXZoc1VMWjdUaEgxVjdlelZ5ZU82dW9lSGk0ZW81OEtKQ0VkaDB6NUNyb21WekJqMzh6VkFnWUJKekJlaUQ5RkdTWW41Yk1QcXpuNCtZPSIsImFtciI6WyJwd2QiLCJtZmEiXSwiYXBwaWQiOiJhN2VlOGY4MS04OGU3LTRiYmQtOGQyMC1hZTU0YjFiZGNmZmYiLCJhcHBpZGFjciI6IjAiLCJmYW1pbHlfbmFtZSI6IlZpamF5a3VtYXIgR2FuZ2FsIiwiZ2l2ZW5fbmFtZSI6IlZlZW5hIiwiaXBhZGRyIjoiMTE1LjExMC4yMDMuMTI4IiwibmFtZSI6IlZpamF5a3VtYXIgR2FuZ2FsLCBWZWVuYSIsIm9pZCI6ImJlODFjMmUwLTZkOGYtNDY5Yy04ODkwLWI4MjI5MmQ5ODgwZSIsIm9ucHJlbV9zaWQiOiJTLTEtNS0yMS04NjE1Njc1MDEtNDEzMDI3MzIyLTE4MDE2NzQ1MzEtNTc0Mjg2MCIsInJoIjoiMC5BU1lBRGgwaDgxc1N3MEtHMnpJckdhWmFJcENwSVY0Wm54TkF2SkkwQnp5c0tsTW1BRFUuIiwicm9sZXMiOlsiRGVmYXVsdF9BY2Nlc3MiLCJEZXZlbG9wZXJfQWNjZXNzIl0sInNjcCI6InVzZXJfaW1wZXJzb25hdGlvbiIsInN1YiI6InJXeHBBeVR1YkgzWlpfdEdDQzlxX0h6ZTlxQXJvQlJicXhqUV9raDFScWsiLCJ0aWQiOiJmMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIiLCJ1bmlxdWVfbmFtZSI6InYudmlqYXlrdW1hci5nYW5nYWxAZHMuZGV2LmFjY2VudHVyZS5jb20iLCJ1cG4iOiJ2LnZpamF5a3VtYXIuZ2FuZ2FsQGRzLmRldi5hY2NlbnR1cmUuY29tIiwidXRpIjoiTm1fSUZvUXg1MGFpN0Y1Y0ItSXpBQSIsInZlciI6IjEuMCJ9.gOfF0DHnE3dfhu7GIJ8g4374RALnjflRtZYjLLgIDxOW2WnrraEtO94BjDrRUw-1sql5mfC0oudB6a8vnSeKnCtc3U8OU2j7qvIIA44KqmxyhRmhzL7H_diuXkdOJGKgjcRgnkOFh2uUd0DaFRZu3AxadLuctDXpQsW15UYUyYo9Es4bEoeFfjm5evS32kOlQkKgyOVLYhLXRfODPD8NBFefwfEeoNWSERKtRxbKdNASSkBE4p4ECgiC-KSut16KneKMnS3xfv9jaadhPYZgyrGK2-XZiifTHWLBhg483H5bUvURdovloWZsVH9-E1SlBNp7A2RHOrWzLlpsI0qcUw', decodedHeader: { kid: 'L1KfKFI_jnXbwWc22xZxw1sUHH0' } })
        tokenAuthentication.mockResolvedValue({ exp: 1715787774 })
        getClientLevels.mockResolvedValue([
            {
                "clientUId": "0259691A-E2D1-452C-AEC4-30E01400FE7A",
                "clientName": "RN",
                "level1Label": "Level 1",
                "level2Label": "Level 2",
                "levels": [
                    {
                        "level1UId": "F97AD388-EC58-4BC3-AC01-ECE0A77BF46A",
                        "level1Name": "IT Department",
                        "level2": [
                            {
                                "level2UId": "0C9B70F9-B36B-4779-8EE4-4D966259B190",
                                "level2Name": "IT Leadership"
                            }
                        ]
                    }
                ]
            }])
        await azureController(context, req)
        //Assertion
        expect(context.res).toHaveProperty('body')
        expect(context.res.body).toHaveProperty('success', true)
        expect(context.res.body).toHaveProperty('data')
    })

    it('Schema Error scenario authorization undefined', async () => {
        req = {
            headers: {}
        }
        await azureController(context, req)
        expect(context.res).toHaveProperty('body')
        expect(context.res.body).toHaveProperty('success', false)
    })

    it('Schema Error scenario process.env undefined', async () => {
        process.env = {
            AUTHENTICATION_TOKEN_URL: ''
        }
        await azureController(context, req)
        expect(context.res).toHaveProperty('body')
        expect(context.res.body).toHaveProperty('success', false)
    })

    // it('Schema Error scenario token expiry ', async () => {
    //     req = {
    //         headers: {}
    //     }
    //     await azureController(context, req)
    //     expect(context.res).toHaveProperty('body')
    //     expect(context.res.body).toHaveProperty('success', false)
    // })

})
