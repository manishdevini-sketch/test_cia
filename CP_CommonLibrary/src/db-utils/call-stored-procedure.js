const { API_ROLES } = require('../enum/constant');
const { InternalError } = require('../errors');
const { STORED_PROCEDURES_WITH_RESTRICTED_UID } = require('./constants');
const { QueryTypes } = require('sequelize');

/**
 * Calls a stored procedure using the sequelize client passed. This will conditionally check the context to determine if the results need additional restrictions.
 *
 * The bindings argument is a key-value pair object where the key is the name of the parameter as it should be passed to the stored procedure
 *
 * @example
 * // will execute a query with the query string `EXEC [dbo].[usp_getmyrecords] @MyParam='foo', @MySecondParam='bar';`
 * callStoredProcedure(ctx, sequelize, 'usp_getmyrecords', {
 *  MyParam: 'foo',
 *  MySecondParam: 'bar'
 * })
 *
 * @param {Context} ctx
 * @param {Sequelize} sequelize
 * @param {string} sp
 * @param {object} bindings
 * @returns {Promise}
 */
async function callStoredProcedure(ctx, sequelize, sp, bindings) {
  const allBindings = { ...bindings };

  if (ctx) {
    if (!ctx.userInfoUId || !ctx.roles) {
      throw new InternalError('User info has not been set in the context.');
    }

    const { userInfoUId, roles } = ctx;

    if (!sequelize) {
      throw new InternalError('Invalid sequelize argument passed.');
    }

    if (storedProcedureHasRestrictedUserUid(sp) && userIsRestricted(roles)) {
      allBindings.restrictedUserUid = userInfoUId;
    }
  }

  const queryString = constructQueryString(sp, allBindings);

  return await sequelize.query(queryString, {
    replacements: allBindings,
    type: QueryTypes.RAW,
  });
}

async function callStoredProcedureMsSQL(ctx, request, sp, bindings) {
  const allBindings = { ...bindings };
  try {
  if (ctx) {
   if (!ctx.userInfoUId || !ctx.roles) {
      throw new InternalError('User info has not been set in the context.');
   }

    const { userInfoUId, roles } = ctx;

    if (!request) {
     throw new InternalError('Invalid pool mssql argument passed.');
    }

    if (storedProcedureHasRestrictedUserUid(sp) && userIsRestricted(roles)) {
      allBindings.restrictedUserUid = userInfoUId;
    }
  }

    const queryString = constructQueryStringMsSQL(sp, allBindings);
    
     // Execute the query
   return  await request.query(queryString);
  
  } catch (error) {
    throw new InternalError('Error executing stored procedure: ' + error.message);
  }
 }

function storedProcedureHasRestrictedUserUid(sp) {
  if (typeof sp !== 'string') {
    throw new InternalError('invalid type for sp argument');
  }

  return !!STORED_PROCEDURES_WITH_RESTRICTED_UID.find((s) => s === sp);
}

/**
 * @param {string} sp
 * @param {object} bindings
 */
function constructQueryString(sp, bindings) {
  const spString = `[dbo].[${sp}]`;
  const paramString = Object.keys(bindings)
    .map((b) => '@' + b + '=:' + b)
    .join(', ');
  return `EXEC ${spString} ${paramString}`;
}

function constructQueryStringMsSQL(sp, bindings) {
  const spString = `[dbo].[${sp}]`;
  const paramString = Object.keys(bindings)
  .map((b) => `@${b}='${bindings[b]}'`) // Using the actual value of the binding
  .join(', ');
  return `EXEC ${spString} ${paramString}`;
}

/**
 * @param {string[]} roles
 * @returns {boolean}
 */
function userIsRestricted(roles) {
  return roles.some(roleIsRestricted);
}

/**
 * @param {string} role
 * @returns {boolean}
 */
function roleIsRestricted(role) {
  const roleValue = role.toLowerCase();
  return (
    roleValue === API_ROLES.ProgramEditor.toLowerCase() ||
    roleValue === API_ROLES.ProgramViewer.toLowerCase() ||
    roleValue === API_ROLES.ProjectEditor.toLowerCase() ||
    roleValue === API_ROLES.ProjectViewer.toLowerCase()
  );
}

module.exports = { callStoredProcedure, callStoredProcedureMsSQL };

