const { asyncAwaitHandler } = require('../../utils/async-await-handler');

describe('Async/Await Handler', () => {
  it('should return an object with a response property', async () => {
    const promise = Promise.resolve('test');
    const { error, response } = await asyncAwaitHandler(promise);

    expect(error).toBeNull();
    expect(response).toEqual('test');
  });

  it('should return an object with an error property', async () => {
    const promise = Promise.reject('test');
    const { error, response } = await asyncAwaitHandler(promise);

    expect(error).toEqual('test');
    expect(response).toBeNull();
  });
});
