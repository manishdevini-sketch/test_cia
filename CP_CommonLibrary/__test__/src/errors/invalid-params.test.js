const InvalidParamError = require('../../../src/errors/invalid-params')

describe('InvalidParamError Class', () => {
  let invalidParamError

  beforeEach(() => {
    invalidParamError = new InvalidParamError('test')
  })

  test('should exist', () => {
    expect(typeof invalidParamError).toBe('object')
  })

  test('should be instance of error class', () => {
    expect(true).toBe(invalidParamError instanceof Error)
  })

  test('should have expected status code', () => {
    expect(invalidParamError.status).toBe(422)
  })

  test('should have expected message', () => {
    expect(invalidParamError.message).toBe('test')
  })

  test('should have expected body', () => {
    expect(invalidParamError.body).toEqual({
      error: 'Unknown data provided',
      errorCode: undefined,
      errorDetails: 'test',
      success: false,
      msg: 'test',
      status: 422,
    })
  })
})

