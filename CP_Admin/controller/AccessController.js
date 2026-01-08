const { isEmpty } = require('lodash')
const { jwtDecode } = require('jwt-decode')
const sequelize = require('../config/database')
const Constant = require('../config/constant')
const CustomError = require('../utils/custom-error-class')

/**
 * function to check loggedIn user is either super admin or client admin
 * @param {*} userEmail loggedInUserEmail
 * @param {*} roleId loggedInRole
 */
const checkLoggedInUserAuthority = async (accessToken, clientId) => {
  try {
    const userResponse = await checkUserPrivilege(accessToken)
    const checkRoleExists = userResponse.checkRoleExists
    const accessTokenRes = userResponse.accessTokenRes

    if (checkRoleExists.length > 1) {
      const clientAdminExists = checkRoleExists.filter(
        (el) =>
          el.clientId == clientId &&
          el.roles.roleId == Constant.roles.CLIENT_ADMIN
      )
     return await checkClientAdminExists(clientAdminExists, accessTokenRes) 
    } else {
      accessTokenRes.role = checkRoleExists[0].roles.role || ''
      accessTokenRes.roleId = checkRoleExists[0].roles.roleId || ''
      if (checkRoleExists[0].roles.roleId == Constant.roles.SUPER_ADMIN) {
        return accessTokenRes
      } else if (
        checkRoleExists[0].roles.roleId == Constant.roles.CLIENT_ADMIN
      ) {
        if (checkRoleExists[0].clientId != clientId) {
          throw new Error('Access Denied!')
        }
        return accessTokenRes
      } else {
        throw new Error('Unauthorized Access!')
      }
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 * function to verify token & get user details
 * @param {*} accessToken authorization headers
 * @param {*} roleId user role id
 * @param {*} clientId client id
 * @returns
 */
const checkUserPrivilege = async (accessToken) => {
  try {
    const accessTokenRes = await verifyToken(accessToken)
    const checkRoleExists = await checkUserRoleAccess(
      accessTokenRes.unique_name,
      '',
      ''
    )
    return {
      accessTokenRes,
      checkRoleExists,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 * function to get user role data if exists
 * @param {*} userEmail
 * @param {*} roleId
 * @param {*} clientId
 * @returns
 */
const checkUserRoleAccess = async (userEmail, roleId, clientId) => {
  try {
    const dynamicWhereCondition = {
      userEmail,
    }
    if (clientId != '') {
      dynamicWhereCondition.clientId = clientId
    }
    if (roleId != '') {
      dynamicWhereCondition.roleId = roleId
    }

    const result = await sequelize.query(
      'EXEC [usp_getrolesbyemailId] @EmailId=:userEmail',
      {
        replacements: {
          userEmail,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )
    if (isEmpty(result[0])) {
      throw new CustomError(403, 'Forbidden.')
    }
    return result
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 * function to decode accessToken and get details
 * @param {*} accessToken accessToken recieved in API header
 * @returns
 */
const verifyToken = async (accessToken) => {
  try {
    const decoded = jwtDecode(accessToken.split('Bearer ')[1])
    if (!decoded.unique_name || !decoded.exp || !decoded.oid) {
      throw new CustomError(
        401,
        'Unauthorized. Access token is missing or invalid.'
      )
    }
    return decoded
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 *
 * @param {*} userEmail user email
 * @returns
 */
const getUserRole = async (userEmail) => {
  const [result] = await sequelize.query(
    'EXEC [usp_getrolesbyemailId] @EmailId=:userEmail',
    {
      replacements: {
        userEmail,
      },
      type: sequelize.QueryTypes.RAW,
    }
  )
  return result
}

const checkClientAdminExists = async (clientAdminExists, accessTokenRes) => {
  if (isEmpty(clientAdminExists)) {
    throw new Error('Access Denied!')
  } else {
    accessTokenRes.role = clientAdminExists[0].roles.role || ''
    accessTokenRes.roleId = clientAdminExists[0].roles.roleId || ''
    return accessTokenRes
  }
}

module.exports = {
  checkLoggedInUserAuthority,
  checkUserPrivilege,
  getUserRole,
}

