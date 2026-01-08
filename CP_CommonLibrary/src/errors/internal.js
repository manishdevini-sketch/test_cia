const CommonError = require('./common');
const { ERROR_LABEL } = require('../enum/constant');

module.exports = class InternalError extends CommonError {
  constructor(message, errorCode) {
    super(message);
    this.status = 500;
    this.body = {
      success: false,
      error: ERROR_LABEL.INTERNAL,
      errorCode,
      status: this.status,
      msg: message?.toString(),
    };
  }
};

