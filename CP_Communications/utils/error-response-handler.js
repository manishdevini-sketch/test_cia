/**
 * Returns an error response to the client.
 * @param context The Azure Function context
 * @param {(string|Object|Error)} error The actual error object/message which will be logged
 * @param {string} responseMessage The friendly error message to return to the client, not exposing the actual error for security reasons
 * @param {number} [code=500] The HTTP status code to return to the client
 */
const returnErrorResponse = (
  context,
  error,
  responseMessage = 'An error occurred.',
  code = 500,
) => {
  context.log.error(error);

  context.res = {
    status: code,
    body: {
      success: false,
      error: responseMessage,
    },
    headers: {
      ...context.res.headers,
      'Content-Type': 'application/json',
    },
  };
};

module.exports = {
  returnErrorResponse,
};
