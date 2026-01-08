jest.spyOn(console, 'error').mockImplementation(() => {})

jest.mock('@cp/common/src/redis', () => ({
    ...jest.requireActual('@cp/common/src/redis'),
    Redis: jest.fn(() => ({
        set: jest.fn(),
        get: jest.fn(() => Promise.resolve(null)),
        del: jest.fn(),
        keys: jest.fn(() => Promise.resolve([])),
        isReady: jest.fn(() => true),
        getClient: jest.fn(() => ({}))
    }))
}))


