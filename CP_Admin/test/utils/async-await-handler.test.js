const { asyncAwaitHandler } = require('../../utils/async-await-handler');

describe('Async await handler', () => {
  it('should return an object with error and response keys', async () => {
    const { error, response } = await asyncAwaitHandler(
      Promise.resolve('test'),
    );

    expect(error).toBeNull();
    expect(response).toEqual('test');
  });

  it('should return an object with error and response keys', async () => {
    const { error, response } = await asyncAwaitHandler(Promise.reject('test'));
    expect(error).toEqual('test');
    expect(response).toBeNull();
  });
});