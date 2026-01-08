const { API_ROLES } = require('@cp/common')
const isArray = require('lodash/isArray')

/**
 * Retrieves the user ID if the user has a role that is restricted to a subset of records.
 * @param {} context
 * @returns {boolean}
 */
function getRestrictedUserId(context) {
  const { roles, userInfoUId } = context
  return roles && isArray(roles) && roles.some(roleIsRestricted)
    ? userInfoUId
    : undefined
}

/**
 * @param {string} role
 * @returns {boolean}
 */
function roleIsRestricted(role) {
  const roleValue = role.toLowerCase()
  return (
    roleValue === API_ROLES.ProgramEditor.toLowerCase() ||
    roleValue === API_ROLES.ProgramViewer.toLowerCase() ||
    roleValue === API_ROLES.ProjectEditor.toLowerCase() ||
    roleValue === API_ROLES.ProjectViewer.toLowerCase()
  )
}

module.exports = { getRestrictedUserId }
