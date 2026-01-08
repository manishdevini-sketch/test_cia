const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const { isEmpty } = require('lodash')
const config = require('../config')
const {getTGPSOrISSSurveyData} = require('@cp/common')

const getClientLabels = async (clientId) => {
    try {
        const baseQuery = `select Field,LabelName from clientlabelmap where ClientUId= '${clientId}' and RowStatusUId = '00100000-0000-0000-0000-000000000000'`
        const labels = await sequelize.query(baseQuery, {
            type: Sequelize.QueryTypes.SELECT,
        })

        if (isEmpty(labels)) {
            throw new Error('No Labels Found!')
        }

        const labelsObj = processLabels(labels);

        checkRequiredLabels(labelsObj);

        return labelsObj;
    } catch (error) {
        console.error(error)
        throw error
    }
}

// please create a new function, so that it won't break the exisitng functionality
const processLabels = (labels) => {
    const labelsObj = {};

    labels.forEach((element) => {
        const field = element.Field;
        const labelName = element.LabelName;

        switch (field) {
            case Constant.LOCATION_LEVEL.Location1:
            case Constant.LOCATION_LEVEL.Location2:
            case Constant.LOCATION_LEVEL.Location3:
            case Constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD:
            case Constant.CLIENT_LABEL.Level02:
            case Constant.CLIENT_LABEL.Level03:
                labelsObj[field] = labelName;
                break;
            default:
                break;
        }
    });

    return labelsObj;
};

const checkRequiredLabels = (labelsObj) => {
    const requiredLabels = [
        Constant.LOCATION_LEVEL.Location1,
        Constant.LOCATION_LEVEL.Location2,
        Constant.LOCATION_LEVEL.Location3,
        Constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD,
        Constant.CLIENT_LABEL.Level02,
        Constant.CLIENT_LABEL.Level03,
    ];

    requiredLabels.forEach((label) => {
        if (!labelsObj[label]) {
            throw new Error('Missing Labels!');
        }
    });
};


const getISSAndTGPSResults = async (token, result, context) => {
    const { stakeholderNames, baSet, level04Map } = processResult(result);

    const dbSchema = config.CPDWHDATABASESCHEMA;
    const { stakeholderNameArray, baUids } = prepareQueries(stakeholderNames, baSet, dbSchema, context);

    const [issResult, tgpsResult] = await Promise.all([
        token ? getTGPSOrISSSurveyData(token, issQuery(stakeholderNameArray, dbSchema), context) : null,
        token ? getTGPSOrISSSurveyData(token, tgpsQuery(baUids, dbSchema, context), context) : null
    ]);
    const shgMap = processISSResult(issResult ? issResult.data.result : null);
    const tgpsMap = await processTGPSResult(tgpsResult ? tgpsResult.data.result : null, level04Map);

    return [shgMap, tgpsMap];
};

const processResult = (result) => {
    const stakeholderNames = [];
    const baSet = new Set();
    const level04Map = new Map();

    for (const obj of result[0]) {
        const baIds = obj.businessArea ? JSON.parse(obj.businessArea) : [];
        const baIdsSet = new Set(baIds.map((baObj) => baObj.businessAreaUid));
        baIds.forEach((baObj) => baSet.add(baObj.businessAreaUid));
        level04Map.set(obj.stakeholderGroups, baIdsSet);
        stakeholderNames.push(obj.stakeholderGroupName);
    }
    return { stakeholderNames, baSet, level04Map };
};

const prepareQueries = (stakeholderNames, baSet, dbSchema, context) => {
    const stakeholderNameArray = "'" + stakeholderNames.join("','") + "'";
    const baArray = Array.from(baSet);
    const baUids = "'" + baArray.join("','") + "'";
    return { stakeholderNameArray, baUids };
};

const issQuery = (stakeholderNameArray, dbSchema) => {
    return `SELECT  name,TEAM_PERFORMANCE_SHGL4
            FROM rndwh_cpdb_${dbSchema}.gold.mv_team_performance_shgl4
            WHERE name IN (${stakeholderNameArray})
            GROUP BY name,TEAM_PERFORMANCE_SHGL4`;
};

const tgpsQuery = (baUids, dbSchema, context) => {
    const clientUid = context.clientUId;
    return `SELECT L2_UID,Level2_Name,zone_name,survey_link,survey_closed_date FROM tgps_${dbSchema}.gold.level2_mapping l2 
            WHERE survey_closed_date IN (SELECT MAX(survey_closed_date) as survey_clsoed_date FROM tgps_${dbSchema}.gold.level2_mapping l2t 
            WHERE l2t.Client_UID='${clientUid}' AND l2t.L2_UID IN (${baUids}) AND l2.L2_UID=l2t.L2_UID 
            GROUP BY L2_UID,Level2_Name)`;
};

const processISSResult = (issResult) => {
    const shgMap = new Map();
    if (issResult?.hasOwnProperty('data_array')) {
        for (const obj of issResult.data_array) {
            if (!shgMap.has(obj[0])) {
                shgMap.set(obj[0], obj[1]);
            }
        }
    }
    return shgMap;
};

const processTGPSResult = async (tgpsResult, level04Map) => {
    const tgpsMap = new Map();
    if (tgpsResult?.hasOwnProperty('data_array')) {
        const tgpsArray = tgpsResult.data_array;
        for (const [key, value] of level04Map) {
            let zone = null;
            let link = null;
            const res = await getZoneAndLinkValue(value, tgpsArray, zone, link);
            zone = res[0];
            link = res[1];
            if (zone && link) {
                tgpsMap.set(key, [zone, link]);
            }
        }
    }
    return tgpsMap;
};


const getISSAndTGPSResultsV2 = async (token, result, context) => {
    const { stakeholderNames, baSet, level04Map } = processResultV1(result);

    const dbSchema = config.CPDWHDATABASESCHEMA
    const { stakeholderNameArray, baUids } = prepareQueries(stakeholderNames, baSet, dbSchema, context);
    const [issResult, tgpsResult] = await Promise.all([
        token ? getTGPSOrISSSurveyData(token, issQuery(stakeholderNameArray, dbSchema), context) : null,
        token ? getTGPSOrISSSurveyData(token, tgpsQuery(baUids, dbSchema, context), context) : null
    ]);
    const shgMap = processISSResult(issResult ? issResult.data.result : null);
    const tgpsMap = await processTGPSResult(tgpsResult ? tgpsResult.data.result : null, level04Map);

    return [shgMap, tgpsMap];
}

const processResultV1 = (result) => { 
    const stakeholderNames = []
    const baSet = new Set()
    const level04Map = new Map()

    for (const obj of result[0]) {
        const baIds = obj.businessAreas ? JSON.parse(obj.businessAreas) : []
        const baIdsSet = new Set(baIds.map((baObj) => baObj.id))

        baIds.forEach((baObj) => baSet.add(baObj.id))

        level04Map.set(obj.stakeholderGroups, baIdsSet)
        stakeholderNames.push(obj.stakeholderGroupName)
    }  
    return { stakeholderNames, baSet, level04Map };
}
const getZoneAndLinkValue = async (baIds, tgpsArray, zone, link) => {
    let min = Constant.OptionsEnum.TgpsMapZoneValues['High Performance']
    let maxDate = '0000/00/00'
    for (const baId of baIds) {
        const l4obj = tgpsArray.find((obj) => obj[0] === baId)
        if (l4obj) {
            const curr = Constant.OptionsEnum.TgpsMapZoneValues[l4obj[2]]
            const currDate = l4obj[4]
            if (currDate > maxDate) {
                maxDate = currDate
                zone = l4obj[2]
                link = l4obj[3]
                min = curr
            } else {
                if (curr < min) {
                    min = curr
                    zone = l4obj[2]
                    link = l4obj[3]
                }
            }
        }
    }
    return [zone, link]
}

module.exports = {
    getClientLabels,
    getISSAndTGPSResults,
    getISSAndTGPSResultsV2
}
