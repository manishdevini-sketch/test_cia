const { table: { STAKEHOLDER } } = require('../constants/table.enum')
const mssqlDB = require('../config/mssqldatabase');
const sql = require("mssql");

const getUserTablePreferences = async (userInfoUId, level) => {
    const results = await mssqlDB.executeQuery(
        'EXEC [usp_getusertablepreferences] @UserInfoUId=@userInfoUId, @TableName=@stakeholder, @Level=@level',
        [
            {
                name: 'userInfoUId', type: sql.UniqueIdentifier, value: userInfoUId
            },
            {
                name: 'stakeholder', type: sql.NVarChar(sql.MAX), value: STAKEHOLDER
            },
            {
                name: 'level', type: sql.NVarChar(sql.MAX), value: level
            }
        ]
    );
    return results.length > 0 && results[0].Columns ? JSON.parse(results[0].Columns) : {};
}

module.exports = {
    getUserTablePreferences
};