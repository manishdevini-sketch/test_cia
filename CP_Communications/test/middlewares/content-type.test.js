const {contentTypeMiddleware} = require('../../middleware/content-type');

describe('Content Type Middleware', () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      res: {
        headers: {},
      },
    };
  });

  test('should set the content type header to application/json', () => {
    contentTypeMiddleware(jest.fn())(context, req);

    expect(context.res.headers['Content-Type']).toEqual('application/json');
  });
});