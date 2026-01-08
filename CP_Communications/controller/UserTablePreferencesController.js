const mssqlDB = require('../config/mssqldatabase');
const sql = require("mssql");

const getUserTablePreferences = async (userInfoUId, level) => {
    const results = await mssqlDB.executeQuery(
        `EXEC usp_getusertablepreferences @UserInfoUId=@userInfoUId, @TableName='COMMUNICATION', @Level=@level`,
        [
            { name: 'level', type: sql.NVarChar(sql.MAX), value: level },
            {
              name: 'userInfoUId',
              type: sql.UniqueIdentifier,
              value: userInfoUId,
            },
        ]
    );
    if (results.length > 0) {
        if (results[0].hasOwnProperty('Columns') && results[0].Columns) {
            return JSON.parse(results[0].Columns)
        } else {
            return {}
        }
    } else {
        return {}
    }
}


module.exports = {
    getUserTablePreferences
};