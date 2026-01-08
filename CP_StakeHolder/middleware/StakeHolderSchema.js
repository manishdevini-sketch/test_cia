const joi = require("joi");
const constant = require("../config/constant");
const { CustomError } = require("@cp/common");

// Function to validate payload body using joi
function validateBody(body) {
  const allowedParams = ["fileName", "clientId", "projectId"];

  const unknownParams = Object.keys(body).filter(
    (param) => !allowedParams.includes(param),
  );

  if (unknownParams.length > 0) {
    throw new CustomError(
      `Unknown parameter(s): ${unknownParams.join(", ")}`,
      400,
      {
        success: false,
        error: constant.errorMsg.UNKNOWN,
      },
    );
  }
  const schema = joi
    .object({
      fileName: joi.string().required(),
      clientId: joi
        .string()
        .guid({ version: ["uuidv4"] })
        .required(),
      projectId: joi
        .string()
        .guid({ version: ["uuidv4"] })
        .required(),
    })
    .required();

  const { error, value } = schema.validate(body, { abortEarly: false });

  if (error) {
    const reason = error?.details
      ? error?.details.map((error) => error.message).join(", ")
      : constant.errorMsg.INVALID;
    throw new CustomError(reason, 422, {
      success: false,
      error: constant.errorMsg.INVALID,
    });
  }

  return { value };
}

// Function to validate upload file type using joi
function validateFileType(fileName) {
  const schema = joi
    .string()
    .valid(constant.FileType)
    .error(
      new CustomError("File is not in CSV format!", 422, {
        success: false,
        error: constant.errorMsg.FORMAT,
      }),
    );
  return schema.validate(fileName.split(".")[1]);
}

/**
 * function to validate bulk upload payload
 * @param {*} body json payload data
 * @returns validation errors if any
 */
async function validatePayload(ctx, req) {
  const body = req.body;
  const validationResult = validateBody(body);
  if (validationResult.status) {
    return validationResult;
  }

  if (
    !body.fileName.split(".")[1] ||
    body.fileName.split(".")[1] === undefined
  ) {
    throw new CustomError("Invalid file format", 422, {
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
}

module.exports = {
  validatePayload,
};
