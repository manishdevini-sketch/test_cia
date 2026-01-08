const joi = require('joi')
const constant = require('../config/constant')
const { CustomError } = require('@cp/common')


function validateBodyOrg(body) {
  const allowedParams = ['fileName', 'clientId']
  const unknownParams = Object.keys(body).filter(
    (param) => !allowedParams.includes(param)
  )

  if (unknownParams.length > 0) {
    throw new CustomError(
      `Unknown parameter(s): ${unknownParams.join(', ')}`,
      400,
      {
        success: false,
        error: constant.errorMsg.UNKNOWN,
      }
    )
  }

}

function validateBodyDataConsents(body) {
  const allowedParams = ['fileName']
  const unknownParams = Object.keys(body).filter(
    (param) => !allowedParams.includes(param)
  )

  if (unknownParams.length > 0) {
    throw new CustomError(
      `Unknown parameter(s): ${unknownParams.join(', ')}`,
      400,
      {
        success: false,
        error: constant.errorMsg.UNKNOWN,
      }
    )
  }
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
      })
    )
  return schema.validate(fileName.split('.')[1])
}

async function validatePayloadOrg(ctx, req) {
  const body = req.body
  validateBodyOrg(body)

  if (
    !body.fileName.split('.')[1] ||
    body.fileName.split('.')[1] === undefined
  ) {
    throw new CustomError(constant.InvalidFile, 422, {
      success: false,
      error: constant.errorMsg.FORMAT,
    })
  } else {
    const fileTypeResult = validateFileType(body.fileName)

    if (fileTypeResult.error) {
      throw new CustomError(fileTypeResult.error.message, 422, {
        success: false,
        error: constant.errorMsg.FORMAT,
      })
    }
  }
}

async function validatePayloadClientConsent(ctx, req) {
  
  const body = req.body
  validateBodyDataConsents(body)  

  if (
    !body.fileName.split('.')[1] ||
    body.fileName.split('.')[1] === undefined
  ) {
    throw new CustomError('Invalid file format', 422, {
      success: false,
      error: constant.errorMsg.FORMAT,
    })
  } else {
    const fileTypeResult = validateFileType(body.fileName)

    if (fileTypeResult.error) {
      throw new CustomError(fileTypeResult.error.message, 422, {
        success: false,
        error: constant.errorMsg.FORMAT,
      })
    }
  }
}

module.exports = {
  validatePayloadOrg,
  validatePayloadClientConsent,
}
