const { QueryTypes } = require('sequelize');
const { InternalError } = require('../errors');

/**
 * Retrieves the ClientUId for a Program with an ID of programUId
 * @param {Sequelize} sequelize
 * @param {string} programUId
 * @returns {string | null}
 */
async function retrieveClientUIdFromProgramUId(sequelize, programUId) {
  if (!sequelize) {
    throw new InternalError('Invalid argument provided for sequelize');
  }

  const results = await sequelize.query(
    'SELECT ClientUId FROM Program WHERE ProgramUId = :programUId and Rowstatusuid= :RowStatusUId',
    {
      replacements: {
        programUId,
        RowStatusUId: '00100000-0000-0000-0000-000000000000'
      },
      type: QueryTypes.SELECT,
    }
  );

  return results[0]?.ClientUId;
}

/**
 * Retrieves the ClientUId for a Project with an ID of projectUId
 * @param {Sequelize} sequelize
 * @param {string} programUId
 * @returns {string | null}
 */
async function retrieveClientUIdFromProjectUId(sequelize, projectUId) {
  if (!sequelize) {
    throw new InternalError('Invalid argument provided for sequelize');
  }

  const results = await sequelize.query(
    `
      SELECT Program.ClientUId
      FROM Project
      INNER JOIN Program
          ON Program.ProgramUId = Project.ProgramUId
      WHERE Project.ProjectUId = :projectUId and
      Project.RowStatusUid = :RowStatusUId and
      Program.RowStatusUId= :RowStatusUId
    `,
    {
      replacements: {
        projectUId,
        RowStatusUId: '00100000-0000-0000-0000-000000000000'
      },
      type: QueryTypes.SELECT,
    }
  );

  return results[0]?.ClientUId;
}

module.exports = {
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
};

