const CommonError = require('./common');
const { ERROR_LABEL } = require('../enum/constant');

module.exports = class NotFoundError extends CommonError {
  constructor(message, errorCode) {
    super(message);
    this.status = 404;
    this.body = {
      success: false,
      error: ERROR_LABEL.NOT_FOUND,
      errorCode,
      status: this.status,
      msg: message?.toString(),
    };
  }
};

