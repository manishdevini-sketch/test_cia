const { returnErrorResponse } = require('../../utils/error-response-handler');

describe('Error Response Handler', () => {
  const context = {
    log: {
      error: jest.fn(),
    },
    res: {},
  };

  it('should return an object with a status code of 500 (default)', () => {
    returnErrorResponse(context, 'actual error');

    expect(context.log.error).toHaveBeenCalledWith('actual error');
    expect(context.res.status).toEqual(500);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toEqual({ success: false, error: 'An error occurred.' });
  });

  it('should return an error response', () => {
    const error = 'Test error';
    const responseMessage = 'Test response message';
    const code = 400;

    returnErrorResponse(context, error, responseMessage, code);

    expect(context.log.error).toHaveBeenCalledWith(error);
    expect(context.res).toEqual({
      status: code,
      body: {
        success: false,
        error: responseMessage,
      },
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
    });
  });
});