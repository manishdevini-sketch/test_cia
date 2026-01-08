const { isEmpty } = require('lodash');
const sequelize = require('../config/database');
const Constant = require('../config/constant');
const CustomError = require('../utils/custom-error-class');

/**
 * function to check loggedIn user is either super admin or client admin
 * @param {*} userEmail loggedInUserEmail
 * @param {*} roleId loggedInRole
 */

const checkLoggedInUserAuthority = async (accessToken, clientId) => {
  try {
    const userResponse = await checkUserPrivilege(accessToken);
    const { checkRoleExists, accessTokenRes } = userResponse;

    if (checkRoleExists.length > 1) {
      handleMultipleRoles(checkRoleExists, clientId, accessTokenRes);
    } else {
      handleSingleRole(checkRoleExists[0], clientId, accessTokenRes);
    }

    return accessTokenRes;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const handleMultipleRoles = (roles, clientId, accessTokenRes) => {
  const clientAdminExists = roles.filter(
    el =>
      el.clientId == clientId &&
      el.roles.roleId == Constant.roles.CLIENT_ADMIN
  );

  if (isEmpty(clientAdminExists)) {
    throw new Error('Access Denied!');
  } else {
    accessTokenRes.role = clientAdminExists[0].roles.role || '';
    accessTokenRes.roleId = clientAdminExists[0].roles.roleId || '';
  }
};

const handleSingleRole = (role, clientId, accessTokenRes) => {
  accessTokenRes.role = role.roles.role || '';
  accessTokenRes.roleId = role.roles.roleId || '';

  if (role.roles.roleId == Constant.roles.SUPER_ADMIN) {
    return true;
  } else if (role.roles.roleId == Constant.roles.CLIENT_ADMIN) {
    if (role.clientId != clientId) {
      throw new Error('Access Denied!');
    }
  } else {
    throw new Error('Unauthorized Access!');
  }
};


/**
 * function to verify token & get user details
 * @param {*} accessToken authorization headers
 * @param {*} roleId user role id
 * @param {*} clientId client id
 * @returns
 */
const checkUserPrivilege = async (accessTokenRes) => {
  try {
    const checkRoleExists = await checkUserRoleAccess(
      accessTokenRes.unique_name,
      '',
      '',
    );
    return {
      accessTokenRes,
      checkRoleExists,
    };
  } catch (error) {
    console.error(error);
    throw error;
  }
};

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
    };
    if (clientId != '') {
      dynamicWhereCondition.clientId = clientId;
    }
    if (roleId != '') {
      dynamicWhereCondition.roleId = roleId;
    }

    const result = await sequelize.query(
      'EXEC [usp_getrolesbyemailId] @EmailId=:userEmail',
      {
        replacements: {
          userEmail,
        },
        type: sequelize.QueryTypes.RAW,
      },
    );
    if (isEmpty(result[0])) {
      throw new CustomError(403, 'Forbidden.');
    }
    return result;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

module.exports = {
  checkLoggedInUserAuthority,
  checkUserPrivilege,
  checkUserRoleAccess,
};
