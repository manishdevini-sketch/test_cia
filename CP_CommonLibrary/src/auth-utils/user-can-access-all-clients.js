const { API_ROLES } = require('../enum');

/**
 * Determines if the list of roles contain a role that permits them access to all Clients
 * @param {string[]} roles
 * @returns {boolean}
 */
function userCanAccessAllClients(roles) {
  return roles.some(roleCanAccessAllClients);
}

/**
 * @param {string} role
 * @returns {boolean}
 */
function roleCanAccessAllClients(role) {
  return role === API_ROLES.SuperAdmin || role === API_ROLES.Developer;
}

module.exports = {
  userCanAccessAllClients,
};

