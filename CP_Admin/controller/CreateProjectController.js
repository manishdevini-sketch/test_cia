const {
  CustomError,
  InternalError,
  replaceSpaces
 } = require('@cp/common')
const sequelize = require('../config/database')
const { QueryTypes } = require('sequelize')
const {
  invalidateUserProjectAccessCache,
} = require('../utils/invaldiate-user-project-access-cache')
const { handleMultilineAndTab } = require('../utils/utils')

const createProject = async (body, context) => {
  const updatedJson=await handleMultilineAndTab(body,replaceSpaces)
  try {
    const result = await sequelize.query(
      'EXEC [usp_insproject] @JsonArray =:JsonArray , @programUId =:programUId',
      {
        replacements: {
          JsonArray: JSON.stringify(updatedJson),
          programUId: updatedJson.programId,
        },
        type: QueryTypes.RAW,
      }
    )

    if (result[0][0].Error) {
      const [error] = JSON.parse(result[0][0].Error)
      if (error.status === 422) {
      
        throw new CustomError(error.message, error.status, {
          success: false,
          message: error.message,
        })
    
      } 
      else if (error.status === 409) {      
        throw new CustomError(error.message, error.status, {
          success: false,
          message: error.message,
        }, 1)    
      }
      else if (error.status === 500) {
        throw new InternalError(error.message)
      } 
    } else {
      invalidateUserProjectAccessCache(context)
      // On Success
      return result
    }
  } catch (error) {
    context.log.error('Creating Project is failed: ', error)
    throw error
  }
}

module.exports = { createProject }
