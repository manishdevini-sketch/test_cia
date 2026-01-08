const { InternalError } = require('../../../src/errors')
const { default: axios } = require('axios')
const { DWH } = require('../../../src/services/data-warehouse-service')

jest.mock('axios')

describe('data-warehouse-service', () => {
  describe('query', () => {
    let sql
    let context

    beforeEach(() => {
      sql = 'select * from fact_prog_kpi'
      context = {
        log: { warn: jest.fn(), error: jest.fn() },
      }
    })

    afterEach(() => {
      jest.clearAllMocks()
    })

    test('should return data array', async () => {
      axios.post
        .mockReturnValueOnce({ data: { access_token: 'token' } })
        .mockReturnValueOnce({
          data: { status: { state: 'SUCCEEDED' }, result: { data_array: [] } },
        })
      const res = await DWH.query(sql, context)
      expect(res.data.status.state).toEqual('SUCCEEDED')
      expect(res.data.result).toHaveProperty('data_array')
    })

    test('should handle missing SQL statement', async () => {
      expect(DWH.query(null, context)).rejects.toThrow(InternalError)
    })

    test('should handle missing context object', async () => {
      expect(DWH.query(sql, null)).rejects.toThrow(InternalError)
    })

    test('should handle missing bearer token', async () => {
      expect(DWH.query(sql, context)).rejects.toThrow(InternalError)
    })

    test('should retry after failing attempt', async () => {
      axios.post
        .mockResolvedValueOnce({ data: { access_token: 'token' } })
        .mockResolvedValueOnce({
          data: { status: { state: 'PENDING' }, result: { data_array: [] } },
        })

      let error
      try {
        await DWH.query(sql, context, 1)
      } catch (e) {
        error = e
      }

      expect(error).toBeInstanceOf(InternalError)
      expect(context.log.warn).toHaveBeenCalledTimes(1)
    })
  })

  describe('getBearerToken', () => {
    let context

    beforeEach(() => {
      context = {
        log: { error: jest.fn() },
      }
    })

    afterEach(() => {
      jest.clearAllMocks()
    })

    test('should return a token', async () => {
      const token = 'token123'
      axios.post.mockReturnValueOnce({ data: { access_token: token } })
      const result = await DWH.getBearerToken(context)
      expect(result).toEqual(token)
    })

    test('should handle axios error', async () => {
      axios.post.mockRejectedValueOnce(new Error('something went wrong'))
      await DWH.getBearerToken(context)
      expect(context.log.error).toHaveBeenCalled()
    })
  })
})

