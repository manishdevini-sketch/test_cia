const Sequelize = require('sequelize');

const config = require('./dbConfig');

module.exports = db = {};
initialize();

async function initialize() {
  const dialect = 'mssql';
  const host = config.server;
  const userName = config.user;
  const password = config.password;

  const sequelize = new Sequelize(config.database, userName, password, {
    host,
    dialect,
    define: {
      freezeTableName: true,
      timestamps: false,
    },
  });

  console.log('connected to db');
  db.RecommendedActions = require('../models/RecommendedActionsModel')(
    sequelize,
  );
  db.StakeholderInsights = require('../models/StakeholderInsightsModel')(
    sequelize,
  );

  await sequelize.sync({ force: false });

  sequelize.authenticate().then(
    (authenticate) => {
      console.log('====================================');
      console.log('connected');
      console.log('====================================');
    },
    (error) => {
      console.log('====================================');
      console.log('Error Occured');
      console.log('====================================');
    },
  );
}
