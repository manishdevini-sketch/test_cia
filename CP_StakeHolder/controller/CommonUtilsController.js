const constant = require('../config/constant')
const sequelize = require('../config/database')
const { default: axios } = require('axios')
const config = require('../config')
const { callStoredProcedure } = require('@cp/common')
const { ForbiddenError } = require('@cp/common/src/errors')

const getProjectIds = async (context, id, level) => {
        let projectIds
        if (level === constant.Ids_Level_Program) {
            const projectIdList = await callStoredProcedure(
                context,
                sequelize,
                'usp_getprojectids',
                {
                    ID: id,
                }
            )

            if (projectIdList?.[0]?.[0]?.ERROR === '403') {
                throw new ForbiddenError()
            }

            projectIds = projectIdList[0][0].project_id
        } else if (level === constant.Ids_Level_Project) {
            projectIds = id
        }

        return projectIds
}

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
        }
    )
    return result
}

const getBearerToken = async (context) => {
    // to connect to DWH API
    const tokenApi = config.CPDWHURL+"oidc/v1/token"
    // for request body
    const requestData = {
        grant_type: constant.DWH_VALUE1,
        scope: constant.DWH_VALUE2,
    }
    const encodedData = new URLSearchParams(requestData).toString()
    // for request authentication
    const username = config.CPDWHUSERNAME
    const password = config.CPDWHPASSWORD
    return axios.post(tokenApi, encodedData, {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        auth: {
            username,
            password,
        },
    }).then((response) => {
        return response.data.access_token;
    }).catch((error) => {
        context.log.error('axios error.. ', error.message);
    })
}

module.exports = {
    getProjectIds,
    getUserRole,
    getBearerToken,
}
