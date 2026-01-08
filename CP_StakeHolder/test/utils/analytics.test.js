const { default: axios } = require('axios')
const { logFablePlusAnalytics } = require('../../utils/analytics')

jest.mock('axios', () => ({
  default: {
    create: jest.fn().mockReturnThis(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}))

describe('logFablePlusAnalytics', () => {
  let result, clientId

  beforeEach(() => {
    result = [
      [
        { Output_JSON: '[{"OutputMessage":"Success!","OutputCode":1}]' },
        {
          Create_JSON:
            '[{"stakeholderGroupName":"SH1 Test","stakeholderUuid":"218D47BD-0F97-4039-BFFB-1AB63523F7E8"}]',
        },
        {
          Update_JSON: null,
        },
      ],
    ]

    clientId = 'test-client-id'
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should send data with POST', async () => {
    await logFablePlusAnalytics(result, clientId)

    expect(axios.post).toHaveBeenCalled()
    expect(axios.patch).not.toHaveBeenCalled()
  })

  it('should send data with PATCH', async () => {
    result = [
      [
        { Output_JSON: '[{"OutputMessage":"Success!","OutputCode":1}]' },
        {
          Create_JSON: null,
        },
        {
          Update_JSON:
            '[{"stakeholderGroupName":"SH2 Test","stakeholderUuid":"218D47BD-0F97-4039-BFFB-1AB63523F7E8"}]',
        },
      ],
    ]

    await logFablePlusAnalytics(result, clientId)

    expect(axios.post).not.toHaveBeenCalled()
    expect(axios.patch).toHaveBeenCalled()
  })

  it('should fails silently when there is an error', async () => {
    let error

    axios.post.mockRejectedValue(new Error('Error'))

    try {
      await logFablePlusAnalytics(result, clientId)
    } catch (e) {
      error = e
    }

    expect(error).toBeUndefined()
    expect(axios.post).toHaveBeenCalled()
    expect(axios.patch).not.toHaveBeenCalled()
  })
})
