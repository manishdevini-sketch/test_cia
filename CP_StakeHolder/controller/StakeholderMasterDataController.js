const sequelize = require('../config/database')
const constant = require('../config/constant')
const { CustomError, callStoredProcedure } = require('@cp/common')
const _ = require('lodash')

const getReferenceData = async (id, clientId, level, ctx) => {
    try {
        const results = await callStoredProcedure(ctx, sequelize, 'usp_gettemplatemasterdata_v2_Redesigned', {
            Id: id,
            Level: level,
            ClientID: clientId,
        });

        handleErrors(results);

        const groupedData = groupData(results);

        return extractData(groupedData);
    } catch (error) {
        console.error(error);
        throw error;
    }
};

const handleErrors = (results) => {
    if (results?.[0]?.[0]?.ERROR === '404') {
        throw new CustomError(constant.errorMsg.NOTFOUND, 404, { success: false, error: constant.errorMsg.NOTFOUND });
    } else if (results?.[0]?.[0]?.ERROR) {
        throw new Error();
    }
};

const extractData = (groupedData) => {
    const extract = (data) => (groupedData[data] ? _.map(groupedData[data], _.values) : []);

    return {
        workStream: extract('workstream'),
        locations1: extract('locations1'),
        locations2: extract('locations2'),
        persona: extract('persona'),
        projects: extract('projects'),
        channel: extract('channel'),
        contentType: extract('contentType'),
        changeImpact: extract('changeImpact'),
        bph1: extract('bph1'),
        bph2: extract('bph2'),
        level1: extract('level1'),
        level2: extract('level2'),
        level3: extract('level3'),
        level4Location1: extract('level4Location1'),
        level4Location2: extract('level4Location2'),
        level4Location3: extract('level4Location3'),
        level3list: extract('level3List'),
        LocationUId: extract('LocationUId'),
        lowestlocation: extract('lowestlocation')
    };
};



const getKey = (item) => {
    const keys = [
        { key: 'workstream', value: item.WorkStreamName },
        { key: 'locations1', value: item.locationLevel1 },
        { key: 'locations2', value: item.locationLevel2 },
        { key: 'persona', value: item.persona },
        { key: 'projects', value: item.projectDependencies },
        { key: 'channel', value: item.channels },
        { key: 'contentType', value: item.contentType },
        { key: 'changeImpact', value: item.changeImpacts },
        { key: 'bph1', value: item.businessProcessLevel1 },
        { key: 'bph2', value: item.businessProcessLevel2 },
        { key: 'level1', value: item.level1 },
        { key: 'level2', value: item.level2 },
        { key: 'languages', value: item.languages },
        { key: 'level4Location1', value: item.level04Location1 },
        { key: 'level4Location2', value: item.level4locationLevel2 },
        { key: 'level4Location3', value: item.level4locationLevel3 },
        { key: 'level3List', value: item.level3List },
        { key: 'LocationUId', value: item.LocationUId },
        { key: 'lowestlocation', value: item.lowestlocation }
    ];

    for (const { key, value } of keys) {
        if (value) {
            return key;
        }
    }

    return 'level3';
};


const groupData = (results) => {
    const groupedData = {}

    results[0].forEach((item) => {
        const key = getKey(item)

        if (!groupedData[key]) {
            groupedData[key] = []
        }

        groupedData[key].push(item)
    })

    return groupedData
}

module.exports = {
    getReferenceData,
}
