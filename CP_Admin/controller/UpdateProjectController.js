const sequelize = require('../config/database')
const {
  CustomError,
  InternalError,
  replaceSpaces
 } = require('@cp/common')
const { handleMultilineAndTab } = require('../utils/utils')

const updateProject = async (body, context, programUId, projectUId) => {
  const modifiedJson=await handleMultilineAndTab(body,replaceSpaces)
  try {
    const result = await sequelize.query(
      'EXEC [usp_updateprojectdetails] @inputjson =:inputjson ,@programUId=:programUId, @projectUId =:projectUId',
      {
        replacements: {
          inputjson: JSON.stringify(modifiedJson),
          programUId,
          projectUId,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (JSON.stringify(result).indexOf('ERROR') > -1)
      // If error object found
      throw new Error()
    else {
      if (result[0][0].Error) {
        const [error] = JSON.parse(result[0][0].Error)
        if (error.status === 422 || error.status === 409) {        
          throw new CustomError(error.message, error.status, {
            success: false,
            message: error.message,
          })
      
        } 
        else if (error.status === 500) {
          throw new InternalError(error.message)
        } 
      }
      else{
      // On Success
      return result
      }
    }
  } catch (error) {
    context.log.error('Update Project is failed: ', error)
    throw error
  }
}

module.exports = {
  updateProject
}
