const sequelize = require('../config/database');

const saveOrUpdateUserTablePreferences = async (preferences) => {
    const { userInfoUId, table, columns, level } = preferences;
    return await sequelize.query(
        "EXEC [dbo].[usp_upsertusertablepreferences] :userInfoUId, :tableName, :columns, :level",
        {
            replacements: {
                userInfoUId: userInfoUId,
                tableName: table,
                columns: JSON.stringify(columns),
                level: level
            },
            type: sequelize.QueryTypes.RAW,
        }
    );
};


module.exports = {
    saveOrUpdateUserTablePreferences 
};