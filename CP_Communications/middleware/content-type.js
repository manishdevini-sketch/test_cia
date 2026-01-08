/**
 * Middleware to set the content type header to application/json
 * @param {Function} handler - The function to wrap
 * @returns {Function} High order function which allows the execution to continue
 */
const contentTypeMiddleware = (handler) => {
  return (context, req) => {
    context.res.headers = {
      ...context.res.headers,
      'Content-Type': 'application/json',
    };

    return handler(context, req);
  };
};

module.exports = { contentTypeMiddleware };
