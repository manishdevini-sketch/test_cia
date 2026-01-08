const sequelize = require('../config/database')
const {  
  InternalError,
  CustomError,
  replaceSpaces
} = require('@cp/common')
const { ProgramErrorCode, ERROR_MESSAGE } = require('../config/constant')
const { handleMultilineAndTab } = require('../utils/utils')

/**
 * Function to insert Program
 * @param {*} JsonArray input JSON
 * @param {*} accessToken accessToken from headers
 * @returns array of objects
 */


const createProgram = async (JsonArray) => {
  const updatedData =JSON.stringify( await handleMultilineAndTab(JSON.parse(JsonArray),replaceSpaces))
  const query = `EXEC usp_insprogram @JsonArray=:updatedData`
  const result = await sequelize.query(query, {
    replacements: {
      updatedData,
    },
    type: sequelize.QueryTypes.RAW,
  })

  if (result[0][0].error) {
    const [error] = JSON.parse(result[0][0].error)
    if (error.status === 409) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      },ProgramErrorCode.DUPLICATE_TITLE)
    } else if (error.status === 500) {
      throw new InternalError(error.message)
    } else {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      })
    }
  }
  return JSON.parse(result[0][0].Output_JSON)
}

/**
 * Function to update Program
 * @param {*} req input JSON
 * @param {*} accessToken accessToken from headers
 * @returns
 */
const updateProgram = async (req) => {
  const updatedData =JSON.stringify( await handleMultilineAndTab(JSON.parse(req),replaceSpaces))
  const query = `exec usp_updateprogram @inputjson=:updatedData`

  const result = await sequelize.query(query, {
    replacements: {
      updatedData,
    },
    type: sequelize.QueryTypes.RAW,
  })

  if (result[0][0].Error) {
    const [error] = JSON.parse(result[0][0].Error)
    const notMessageKeywords =
      !error.message.includes(ERROR_MESSAGE.NOT_ALLOWED) &&
      !error.message.includes(ERROR_MESSAGE.INVERTED_PATTERN) &&
      !error.message.includes(ERROR_MESSAGE.IS_REQUIRED) &&
      !error.message.includes(ERROR_MESSAGE.NOT_VALID) &&
      !error.message.includes(ERROR_MESSAGE.MUST_BE_VALID)
    if (error.status === 409 && error.message.includes('Program') && notMessageKeywords) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      }, ProgramErrorCode.DUPLICATE_TITLE)
    } else if (error.status === 409 && error.message.includes('Phase') && notMessageKeywords) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      }, ProgramErrorCode.DUPLICATE_PHASE)

    } else if (error.status === 409 && error.message.includes('Milestone') && notMessageKeywords) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      }, ProgramErrorCode.DUPLICATE_MILESTONE)
      
    } else if (error.message.includes(ERROR_MESSAGE.NOT_VALID) || error.message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
      throw new CustomError(error.message, 422, {
        success: false,
        error: error.message,
      })
    } else if (error.status === 500) {
      throw new InternalError(error.message)
    } else {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      })
    }
  }
  return JSON.parse(result[0][0].Output_JSON)
}

module.exports = {
  updateProgram,
  createProgram,
}
