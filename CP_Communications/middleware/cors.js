const { allowedOrigin } = require('../utils/allowed-origins');

/**
 * CORS middleware to set the allowed origin header
 * @param {Function} handler - The function to wrap
 * @returns {Function} High order function which allows the execution to continue
 */
const corsMiddleware = (handler) => {
  return (context, req) => {
    context.res.headers = {
      ...context.res.headers,
      ...allowedOrigin(req.headers.origin),
    };

    return handler(context, req);
  };
};

module.exports = corsMiddleware;
