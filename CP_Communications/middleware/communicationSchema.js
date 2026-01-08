const joi = require('joi');
const constant = require('../config/constant');
const { CustomError, HttpStatusCodes } = require('@cp/common');


// Function to validate payload body using joi
function validateBody(body) {
  const allowedParams = ['fileName', 'clientId', 'projectId'];

  const unknownParams = Object.keys(body).filter(
    (param) => !allowedParams.includes(param),
  );

  if (unknownParams.length > 0) {
    throw new CustomError(
      `Unknown parameter(s): ${unknownParams.join(', ')}`,
      400,
      {
        success: false,
        error: constant.errorMsg.UNKNOWN,
      },
    );
  }
  const schema = joi
    .object({
      fileName: joi
        .string()
        .pattern(/^[^.]+\.(csv)$/)
        .required()
        .invalid(null)
        .messages({
          'any.invalid': 'fileName' + constant.joiErrMsg.null,
          'any.required': 'fileName' + constant.joiErrMsg.requiredField,
          'string.empty': 'fileName' + constant.joiErrMsg.empty,
          'string.base': 'fileName' + constant.joiErrMsg.string,
        }),
      clientId: joi
        .string()
        .guid({ version: ['uuidv4'] })
        .required()
        .invalid(null)
        .messages({
          'any.required': 'clientId' + constant.joiErrMsg.requiredField,
          'string.empty': 'clientId' + constant.joiErrMsg.empty,
          'any.invalid': 'clientId' + constant.joiErrMsg.null,
          'string.base': 'clientId' + constant.joiErrMsg.string,
          'string.guid': 'clientId' + constant.joiErrMsg.validGUID,
        }),
      projectId: joi
        .string()
        .guid({ version: ['uuidv4'] })
        .required()
        .invalid(null)
        .messages({
          'any.required': 'projectId' + constant.joiErrMsg.requiredField,
          'string.empty': 'projectId' + constant.joiErrMsg.empty,
          'any.invalid': 'projectId' + constant.joiErrMsg.null,
          'string.base': 'projectId' + constant.joiErrMsg.string,
          'string.guid': 'projectId' + constant.joiErrMsg.validGUID,
        }),
    })
    .required();

  const { error, value } = schema.validate(body, { abortEarly: false });

  if (error) {
    const message = error?.details
      ? error?.details.map((error) => error.message).join(', ')
      : constant.errorMsg.INVALID;

    if (message.includes('is required')){
      throw new CustomError(message, 400, {
        success: false,
        error: message,
      });
    }
    else if (message?.includes?.(constant.ERROR_MESSAGE.MUST_MATCH_PATTERN)) {
      throw new CustomError(
        constant.errorMsg.FORMAT,
         HttpStatusCodes.UNPROCESSABLE_ENTITY,
        {
          success: false,
          error: constant.errorMsg.FORMAT,
        }
      )
    }
    else {
      throw new CustomError(message, 422, {
        success: false,
        error: message,
      });
    }
  }

  return { value };
}

// Function to validate upload file type using joi
function validateFileType(fileName) {
  const schema = joi
    .string()
    .valid(constant.FileType)
    .error(
      new CustomError('File is not in CSV format!', 422, {
        success: false,
        error: constant.errorMsg.FORMAT,
      }),
    );
  return schema.validate(fileName.split('.')[1]);
}

/**
 * function to validate bulk upload payload
 * @param {*} body json payload data
 * @returns validation errors if any
 */
async function validatePayload(ctx, req) {
  try {
    const body = req.body;
    const validationResult = validateBody(body);
    if (validationResult.status) {
      return validationResult;
    }

    const fileName = body.fileName.split('.')[1];
    if (!fileName || fileName === undefined) {
      throw new CustomError('Invalid file format', 422, {
        success: false,
        error: constant.errorMsg.FORMAT,
      });
    } else {
      const fileTypeResult = validateFileType(body.fileName);

      if (fileTypeResult.error) {
        throw new CustomError(fileTypeResult.error.message, 422, {
          success: false,
          error: constant.errorMsg.FORMAT,
        });
      }
    }
  } catch (error) {
    throw new CustomError(error.message, error.status, error.body);
  }
}

module.exports = {
  validatePayload,
};
