describe('CORS Middleware', () => {
    let context;
    let req;
  
    beforeEach(() => {
      context = {
        res: {
          headers: {},
        },
      };
    });
  
    test('should set the access control allow origin header to the origin header', () => {
      process.env.ALLOWED_ORIGINS = 'http://localhost:3000';
      const cors = require('../../middleware/cors');
  
      req = {
        headers: {
          origin: 'http://localhost:3000',
        },
      };
  
      cors(jest.fn())(context, req);
  
      expect(context.res.headers['Access-Control-Allow-Origin']).toEqual(
        'http://localhost:3000',
      );
    });
  
    test('should set the access control allow origin header to *', () => {
      process.env.ALLOWED_ORIGINS = undefined;
      const cors = require('../../middleware/cors');
      req = {
        headers: {},
      };
  
      cors(jest.fn())(context, req);
  
      expect(context.res.headers['Access-Control-Allow-Origin']).toBeUndefined();
    });
  });