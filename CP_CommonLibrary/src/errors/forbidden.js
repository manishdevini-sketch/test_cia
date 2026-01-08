const CommonError = require('./common');
const { ERROR_LABEL } = require('../enum/constant');

module.exports = class ForbiddenError extends CommonError {
  constructor(message, errorCode) {
    super(message);
    this.status = 403;
    this.body = {
      success: false,
      error: ERROR_LABEL.FORBIDDEN,
      errorCode,
      status: this.status,
      msg: message?.toString(),
    };
  }
};

