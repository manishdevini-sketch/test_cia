const sequelize = require('../config/database')
const { callStoredProcedure, convertToNewLine } = require('@cp/common')
const { handleMultilineAndTab } = require('../utils/utils')

/**
 * Function to read single Program
 * @param {*} id ProgramUId
 * @param {*} clientId ClientUId
 * @param {*} userId UserUId
 * @param {*} accessToken accessToken from headers
 * @returns array of objects
 */


const getProgramDetails = async (id, clientId, userId, ctx) => {
  const rs = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getprogramdetails',
    {
      programUId: id,
      clientUId: clientId,
      userUId: userId,
    }
  )
  rs[0][0].phases = JSON.parse(rs[0][0].phases)
  updatedJson = rs[0]
  const result=await handleMultilineAndTab(updatedJson[0],convertToNewLine)

  if (rs[0][0].Error) {
    const res = JSON.parse(rs[0][0].Error)
    if (res[0].ErrorMessage.includes('ProgramUId')) {
      const error = new Error(res[0].ErrorMessage)
      error.code = 404
      throw error
    } else throw new Error(res[0].ErrorMessage)
  } else return [result] 
}

module.exports = {
  getProgramDetails,
}
