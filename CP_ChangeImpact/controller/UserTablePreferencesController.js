
const { table: { CHANGEIMPACT } } = require('../constants/table.enum')
const mssqlDB = require('../config/mssqldatabase');
const sql = require("mssql");

const getUserTablePreferences = async (userInfoUId, level) => {


    const results = await mssqlDB.executeQuery(
        'EXEC usp_getusertablepreferences @UserInfoUId=@userInfoUId, @TableName=@changeimpact, @Level=@level',
        [
            {
                name: 'userInfoUId', type: sql.UniqueIdentifier, value: userInfoUId
            },
            {
                name: 'changeimpact', type: sql.NVarChar(sql.MAX), value: 'CHANGEIMPACT'
            },
            {
                name: 'level', type: sql.NVarChar(sql.MAX), value: level
            }
        ])
    
  
    if (results.length > 0) {
        if (results[0].Columns) {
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