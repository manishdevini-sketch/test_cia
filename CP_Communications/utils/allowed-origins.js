// create a list of allowed origins from the environment variable
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',');

/**
 * Returns the allowed origin header if the origin is in the allowed origins list
 * @param {string} origin - The origin to check
 * @returns {false|{"Access-Control-Allow-Origin"}} - The allowed origin header or false
 */
const allowedOrigin = (origin) =>
  allowedOrigins?.includes(origin) && { 'Access-Control-Allow-Origin': origin };

module.exports = {
  allowedOrigin,
};
