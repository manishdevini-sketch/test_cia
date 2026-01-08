const sequelize = require('../config/database');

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
    },
  );
  return result;
};

module.exports = {
  getUserRole,
};
