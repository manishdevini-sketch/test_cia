const { LOGGER_WEB_JOBS_ENABLED } = require('../../config');
const { logger } = require('../logger');

module.exports = class CommonError extends Error {
  constructor(message, status, body, errorCode) {
    super(message);
    this.message = message;
    this.status = status;
    this.body = body;
    this.errorCode = errorCode;

    if (LOGGER_WEB_JOBS_ENABLED) {
      this.after();
    }
  }

  after() {
    logger.defaultClient.trackException({
      severity: 3,
      exception: this.message,
    });
  }
};

