module.exports = {
  ...require('./change-impact-insights'),
  ...require('./stakeholder-insights'),
  ...require('./communication-insights'),
  ...require('./prog-proj-risk-calculation'),
  ...require('./risk-components'),
  ...require('../db-utils/prog-proj.db'),
  ...require('./utils/utils'),
  ...require('./data-warehouse-service'),
};
