const CommonError = require('./common');
const { ERROR_LABEL } = require('../enum/constant');

module.exports = class BadRequestError extends CommonError {
  constructor(message, errorCode) {
    super(message);
    this.status = 400;
    this.body = {
      success: false,
      error: ERROR_LABEL.INVALID_DATA,
      errorCode,
      status: this.status,
      msg: message?.toString(),
      errorDetails: message?.toString(),
    };
  }
};

