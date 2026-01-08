/* eslint-disable sonarjs/prefer-immediate-return */
const sequelize = require('../config/database')
const { QueryTypes } = require('sequelize')

const createFeedback = async (body, context) => {
  const payload = {
    ClientUId: body.clientId,
    UserInfoUId: body.UserInfoUId,
    Review: body.review,
    Feedback: body.feedback,
  }
  try {
    const results = await sequelize.query(
      `EXEC [usp_insertUserFeedback] @jsonInput=:JsonArray`,
      {
        replacements: {
          JsonArray: JSON.stringify(payload),
        },
        type: QueryTypes.RAW,
      }
    )
    return results
  } catch (error) {
    throw error
  }
}

const getFeedbacks = async (body, context) => {
  const { userInfoUId } = body

  try {
    const results = await sequelize.query(
      `EXEC [usp_getUserFeedback] @UserInfoUId=:userInfoUId`,
      {
        replacements: {
          userInfoUId,
        },
        type: QueryTypes.SELECT,
      }
    )
    const modifiedRes = results?.map((item) => {
      return {
        userFeedbackUId: item.UserFeedbackUId,
        userFeedbackId: item.UserFeedbackId,
        userInfoUId: item.UserInfoUId,
        clientUId: item.ClientUId,
        review: item.review,
        feedback: item.feedback,
        rowStatusUId: item.RowStatusUId,
        createdBy: item.CreatedBy,
        createdOn: item.CreatedOn,
        modifiedBy: item.ModifiedBy,
        modifiedOn: item.ModifiedOn,
      }
    })
    return modifiedRes
  } catch (error) {
    throw error
  }
}

module.exports = { createFeedback, getFeedbacks }
