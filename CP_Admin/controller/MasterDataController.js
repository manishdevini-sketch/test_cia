const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const constant = require('../config/constant')
const { CustomError, callStoredProcedure, callStoredProcedureMsSQL} = require('@cp/common')
const _ = require('lodash')
const config = require('../config')
const sql = require("mssql");

/**
 * Function to get master data
 * @param {*} id - program or project Id
 * @param {*} clientId
 * @param {*} level -PROGRAM or PROJECT
 * @param {*} pageType selected page (changeimpact or stakeholder or communication)
 * @returns {Array} It returns array of master data
 */
const getMasterData = async (id, clientId, level, pageType, ctx) => {
  const [results] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getmasterdata',
    {
      id,
      level,
      clientId,
      pageType,
    }
  )

  if (results[0]?.Output_JSON) {
    throw new CustomError(constant.errorMsg.INVALID, 422, {
      success: false,
      error: JSON.parse(results[0].Output_JSON)[0].OutputMessage,
    })
  }
  const shgResultSet =
    results[0].stakeholderJSON != null
      ? JSON.parse(results[0].stakeholderJSON)
      : []
  if (!shgResultSet.length) {
    return null
  }
  const locationResultSet =
    results[1].locationJSON != null ? JSON.parse(results[1].locationJSON) : null
  const workstreamResultSet =
    results[2].workstreamJSON != null
      ? JSON.parse(results[2].workstreamJSON)
      : null
  const bphResultSet =
    results[3].bphJSON != null ? JSON.parse(results[3].bphJSON) : null
  const shgMappingsResultSet =
    results[4].shgMappings != null ? JSON.parse(results[4].shgMappings) : null

  const shgData = shgMappingsResultSet
    ? await groupedData(shgMappingsResultSet)
    : null

  shgData?.forEach((obj) => {
    for (const key in obj) {
      if (Array.isArray(obj[key]) && obj[key].length === 0) {
        obj[key] = null
      }
    }
  })
  return {
    stakeholders: shgResultSet,
    locations: locationResultSet,
    bph: bphResultSet,
    workstreams: workstreamResultSet,
    shgMapping: shgData,
  }
}

const groupedData = async (shgMappingsResultSet) => {
  const groupedData = shgMappingsResultSet.reduce((acc, obj) => {
    const { Level04uid, l04Name, ...rest } = obj
    if (!acc[Level04uid]) {
      acc[Level04uid] = {
        id: Level04uid,
        name: l04Name,
        workstreams: [],
        locations: [],
        bph: [],
      }
    }

    const workstreams = groupWorkstreams(acc, Level04uid, rest)
    const bph = groupBph(acc, Level04uid, rest)
    const locations = groupLocations(acc, Level04uid, rest)

    acc[Level04uid].workstreams.push(...workstreams)
    acc[Level04uid].bph.push(...bph)
    acc[Level04uid].locations.push(...locations)

    return acc
  }, {})

  return Object.values(groupedData)
}

const groupWorkstreams = (acc, Level04uid, rest) => {
  const childObj = []
  if (rest.projectworkstreammapuid && rest.WorkStreamName) {
    if (
      !acc[Level04uid].workstreams.some(
        (obj) => obj.id === rest.projectworkstreammapuid
      )
    ) {
      childObj.push({
        id: rest.projectworkstreammapuid,
        name: rest.WorkStreamName,
      })
    }
    delete rest.projectworkstreammapuid
    delete rest.WorkStreamName
  }

  return childObj
}

const groupBph = (acc, Level04uid, rest) => {
  const bphObj = []

  if (rest.bphId && rest.bphName) {
    if (!acc[Level04uid].bph.some((obj) => obj.id === rest.bphId)) {
      bphObj.push({
        id: rest.bphId,
        name: rest.bphName,
        level: rest.bphLevel,
      })
    }
    delete rest.bphId
    delete rest.bphName
    delete rest.bphLevel
  }

  return bphObj
}

const groupLocations = (acc, Level04uid, rest) => {
  const locationObj = []

  if (
    (rest.Location1UId && rest.LocationLevel1) ||
    (rest?.Location2UId && rest?.LocationLevel2) ||
    (rest?.Location3UId && rest?.LocationLevel3)
  ) {
    const locationProps = [
      { id: rest.Location1UId, name: rest.LocationLevel1, level: 1 },
      rest?.Location2UId
        ? { id: rest.Location2UId, name: rest.LocationLevel2, level: 2 }
        : null,
      rest?.Location3UId
        ? { id: rest.Location3UId, name: rest.LocationLevel3, level: 3 }
        : null,
    ].filter((obj) => obj !== null)

    locationProps.forEach((locationProp) => {
      if (
        locationProp?.id != '' &&
        !acc[Level04uid].locations.some((obj) => obj.id === locationProp.id)
      ) {
        locationObj.push(locationProp)
      }
    })

    delete rest.Location1UId
    delete rest.LocationLevel1
    delete rest.Location2UId
    delete rest.LocationLevel2
    delete rest.Location3UId
    delete rest.LocationLevel3
  }

  return locationObj
}

const getRefData = async (id, clientId, level) => {
  try {
    const results = await sequelize.query(
      'EXEC [usp_gettemplatemasterdata] @Level=:level, @ID=:id, @ClientID=:clientId',
      {
        replacements: {
          level,
          id,
          clientId,
        },
        type: Sequelize.QueryTypes.RAW,
      }
    ) // Call to SP
    const groupedData = groupData(results)

    // if client Id not found in DB
    if (results?.[0]?.[0]?.ERROR === '404')
      throw new CustomError(constant.errorMsg.NOTFOUND, 404, {
        success: false,
        error: constant.errorMsg.NOTFOUND,
      })

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) throw new Error()

    const locations1 = groupedData.locations1
      ? _.map(groupedData.locations1, _.values)
      : []
    const locations2 = groupedData.locations2
      ? _.map(groupedData.locations2, _.values)
      : []
    const locations3 = groupedData.locations3
      ? _.map(groupedData.locations3, _.values)
      : []
    const level1 = groupedData.level1 ? _.map(groupedData.level1, _.values) : []
    const level2 = groupedData.level2 ? _.map(groupedData.level2, _.values) : []
    const level3 = groupedData.level3 ? _.map(groupedData.level3, _.values) : []

    return {
      locations1,
      locations2,
      locations3,
      level1,
      level2,
      level3,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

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

const getKey = (item) => {
  if (item.locationLevel1) {
    return 'locations1'
  }
  if (item.locationLevel2) {
    return 'locations2'
  }
  if (item.locationLevel3) {
    return 'locations3'
  }
  if (item.Level01) {
    return 'level1'
  }
  if (item.Level02) {
    return 'level2'
  }
  if (item.Level03) {
    return 'level3'
  }
}

/**
 * ---------------------------------------------
 *        Version 2 Functions
 * ---------------------------------------------
 */

/**
 * Function to get master data
 * @param {*} id - program or project Id
 * @param {*} clientId
 * @param {*} level -PROGRAM or PROJECT
 * @param {*} pageType selected page (changeimpact or stakeholder or communication)
 * @returns {Array} It returns array of master data
 */
const getMasterDataV2 = async (id, clientId, level, pageType, ctx) => {
  const [results] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getmasterdata',
    {
      id,
      level,
      clientId,
      pageType,
    }
  )

  if (results[0]?.Output_JSON) {
    throw new CustomError(constant.errorMsg.INVALID, 422, {
      success: false,
      error: JSON.parse(results[0].Output_JSON)[0].OutputMessage,
    })
  }

  const shgResultSet =
    results[0].stakeholderJSON != null
      ? JSON.parse(results[0].stakeholderJSON)
      : []
  if (!shgResultSet.length) {
    return null
  }


  const locationResultSet =
    results[1].locationJSON != null ? JSON.parse(results[1].locationJSON) : null
  const workstreamResultSet =
    results[2].workstreamJSON != null
      ? JSON.parse(results[2].workstreamJSON)
      : null
  const bphResultSet =
    results[3].bphJSON != null ? JSON.parse(results[3].bphJSON) : null
  const shgMappingsResultSet =
    results[4].shgMappings != null ? JSON.parse(results[4].shgMappings) : null

  const shgData = shgMappingsResultSet
    ? await groupedDataV2(shgMappingsResultSet)
    : null

  shgData?.forEach((obj) => {
    for (const key in obj) {
      if (Array.isArray(obj[key]) && obj[key].length === 0) {
        obj[key] = null
      }
    }
  })
  return {
    level04: shgResultSet,
    locations: locationResultSet,
    businessProcessHierarchy: bphResultSet,
    workstreams: workstreamResultSet,
    level04Mapping: shgData,
  }
}

const groupedDataV2 = async (shgMappingsResultSet) => {
  const groupedData = shgMappingsResultSet.reduce((acc, obj) => {
    const { Level04uid, l04Name, ...rest } = obj
    if (!acc[Level04uid]) {
      acc[Level04uid] = {
        id: Level04uid,
        name: l04Name,
        workstreams: [],
        locations: [],
        businessProcessHierarchy: [],
      }
    }

    const workstreams = groupWorkstreams(acc, Level04uid, rest)
    const bph = groupBphV2(acc, Level04uid, rest)
    const locations = groupLocations(acc, Level04uid, rest)

    acc[Level04uid].workstreams.push(...workstreams)
    acc[Level04uid].businessProcessHierarchy.push(...bph)
    acc[Level04uid].locations.push(...locations)

    return acc
  }, {})

  return Object.values(groupedData)
}

const groupBphV2 = (acc, Level04uid, rest) => {
  const bphObj = []

  if (rest.bphId && rest.bphName) {
    if (
      !acc[Level04uid].businessProcessHierarchy.some(
        (obj) => obj.id === rest.bphId
      )
    ) {
      bphObj.push({
        id: rest.bphId,
        name: rest.bphName,
        level: rest.bphLevel,
      })
    }
    delete rest.bphId
    delete rest.bphName
    delete rest.bphLevel
  }

  return bphObj
}


/**
 * ---------------------------------------------
 *        Version 3_1 Functions
 * ---------------------------------------------
 */


const dbConfig = {
  user: config.DB_USERNAME,
  password: config.DB_PASSWORD,
  database: config.DB_NAME,
  server: config.DB_SERVER,
  options: {
    encrypt: true, // Set to true if using Azure SQL
    trustServerCertificate: true, // Set to true for local testing
  },
  pool: {
    max: config.DB_MAX,
    min: config.DB_MIN,
    idleTimeoutMillis: config.DB_IDLE,
  },
};

const getMasterDataV4 = async (id, clientId, level, pageType, ctx) => {
  try {
    const poolSQL = await sql.connect(dbConfig);
    const request = poolSQL.request()
      .input('id', sql.NVarChar(sql.MAX), id)
      .input('level', sql.NVarChar(sql.MAX), level)
      .input('clientId', sql.NVarChar(sql.MAX), clientId)
      .input('pageType', sql.NVarChar(sql.MAX), pageType);

    console.log('sp started')
    const result = await request.query('EXEC usp_getmasterdata_v4 @id=@id, @level=@level, @clientId=@clientId, @pageType=@pageType');
    console.log('sp executed')
    const results = [{
      "allLevelJSON": result?.recordsets[0] || null,
      "locationJSON": result?.recordsets[1] || null,
      "workstreamJSON": result?.recordsets[2] || null,
      "bphJSON": result?.recordsets[3] || null,
      "shgMappings": result?.recordsets[4] || null,
      "shgWorkstreamBPHMapping": result?.recordsets[5] || null,
      "communicationYearJSON": result?.recordsets[6] || null
    }]

    const shgResultSet = results[0]?.allLevelJSON != null ? results[0]?.allLevelJSON : []

    if (!shgResultSet.length) {
      return null
    }

    const locationResultSet = results[0]?.locationJSON != null ? results[0]?.locationJSON : null

    const workstreamResultSet = results[0]?.workstreamJSON != null ? results[0]?.workstreamJSON : null

    const bphResultSet = results[0]?.bphJSON != null ? results[0]?.bphJSON : null

    const shgData = await mergeLevel04LocBPHWorksteam(results);

    return getReponseV2(pageType, shgResultSet, locationResultSet, bphResultSet, workstreamResultSet, shgData, results);

  } catch (err) {
    console.error("Error executing stored procedure:", err);
  } finally {
    sql.close();
  }
}

const mergeLevel04LocBPHWorksteam = async (input) => {
  return input[0]?.shgMappings.map(mapping => {
    const workstreams = input[0]?.shgWorkstreamBPHMapping
      .filter(workstream => workstream?.Level04uid === mapping?.Level04UId)
      .map(workstream => ({
        id: workstream?.projectworkstreammapuid,
        name: workstream?.WorkStreamName
      }))
      .filter(workstream => workstream?.id && workstream?.name);

    const businessProcessHierarchy = input[0]?.shgWorkstreamBPHMapping
      .filter(workstream => workstream?.Level04uid === mapping?.Level04UId)
      .map(workstream => ({
        id: workstream?.bphId,
        name: workstream?.bphName,
        level: workstream?.bphLevel
      }))
      .filter(bph => bph?.id && bph?.name);

    const locations = [
      { id: mapping.Location1UId, name: mapping.LocationLevel1, level: 1 },
      { id: mapping.Location2UId, name: mapping.locationlevel2, level: 2 },
      { id: mapping.Location3UId, name: mapping.locationlevel3, level: 3 }
    ];

    return {
      id: mapping.Level04UId,
      name: mapping.Name,
      workstreams,
      locations,
      businessProcessHierarchy
    };
  });
}

/**
 * ---------------------------------------------
 *        Version 3 Functions
 * ---------------------------------------------
 */

/**
 * Function to get master data
 * @param {*} id - program or project Id
 * @param {*} clientId
 * @param {*} level -PROGRAM or PROJECT
 * @param {*} pageType selected page (changeimpact or stakeholder or communication)
 * @returns {Array} It returns array of master data
 */
const getMasterDataV3 = async (id, clientId, level, pageType, ctx) => {
  const [results] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getmasterdata_v3',
    {
      id,
      level,
      clientId,
      pageType,
    }
  )

  if (results[0]?.Output_JSON) {
    throw new CustomError(constant.errorMsg.INVALID, 422, {
      success: false,
      error: JSON.parse(results[0].Output_JSON)[0].OutputMessage,
    })
  }
  const shgResultSet =
    results[0].allLevelJSON != null
      ? JSON.parse(results[0].allLevelJSON)
      : []
  if (!shgResultSet.length) {
    return null
  }

  const locationResultSet =
    results[1].locationJSON != null ? JSON.parse(results[1].locationJSON) : null
  const workstreamResultSet =
    results[2].workstreamJSON != null
      ? JSON.parse(results[2].workstreamJSON)
      : null
  const bphResultSet =
    results[3].bphJSON != null ? JSON.parse(results[3].bphJSON) : null
  const shgMappingsResultSet =
    results[4].shgMappings != null ? JSON.parse(results[4].shgMappings) : null

  const shgData = shgMappingsResultSet
    ? await groupedDataV2(shgMappingsResultSet)
    : null

  shgData?.forEach((obj) => {
    for (const key in obj) {
      if (Array.isArray(obj[key]) && obj[key].length === 0) {
        obj[key] = null
      }
    }
  })

  return getReponse(pageType, shgResultSet, locationResultSet, bphResultSet, workstreamResultSet, shgData, results);
}

const getReponse = async (pageType, shgResultSet, locationResultSet, bphResultSet, workstreamResultSet, shgData, results) => {

  const responseObj = {
    levels: shgResultSet,
    locations: locationResultSet,
    businessProcessHierarchy: bphResultSet,
    workstreams: workstreamResultSet,
    level04Mapping: shgData,
  }

  if (pageType === constant.pageType.COMMUNICATION) {
    responseObj.associateCommunicationYear = results[5].communicationYearJSON != null ? JSON.parse(results[5].communicationYearJSON) : null
    return responseObj
  } else {
    return responseObj
  }

}



const getReponseV2 = async (pageType, shgResultSet, locationResultSet, bphResultSet, workstreamResultSet, shgData, results) => {

  const responseObj = {
    levels: shgResultSet,
    locations: locationResultSet,
    workstreams: workstreamResultSet,
    businessProcessHierarchy: bphResultSet,
    level04Mapping: shgData,
  }

  if (pageType === constant.pageType.COMMUNICATION) {
    responseObj.associateCommunicationYear = results[0].communicationYearJSON != null ? results[0]?.communicationYearJSON?.map((item) => item?.communicationYear) : null
    return responseObj
  } else {
    return responseObj
  }

}

const getMasterDataV5 = async (id, clientId, level, pageType, ctx) => {
  let spWorkstream,  spBPH,spLocation, spLevel;
    if (pageType === constant.pageType.COMMUNICATION || pageType === constant.pageType.COMMUICATIONDETAILS) {
     spWorkstream= 'usp_getmasterdata_v4_comm_filter_Workstream'
     spBPH='usp_getmasterdata_v4_comm_filter_bph'
     spLocation='usp_getmasterdata_v4_comm_filter_location'
     spLevel='usp_getmasterdata_v4_comm_filter_level' 
    }
   else if(pageType === constant.pageType.STAKEHOLDER){
     spWorkstream= 'usp_getmasterdata_v4_stake_filter_Workstream' // 2 tables 1 master data level04 mapping
     spBPH='usp_getmasterdata_v4_stake_filter_BPH'
     spLocation='usp_getmasterdata_v4_stake_filter_Location'
     spLevel='usp_getmasterdata_v4_stake_filter_level'
   }
   else if(pageType === constant.pageType.CHANGEIMPACTV3){
     spWorkstream= 'usp_getmasterdata_v4_CI_filter_Workstream'
     spBPH='usp_getmasterdata_v4_CI_filter_BPH'
     spLocation='usp_getmasterdata_v4_CI_filter_Location'
     spLevel='usp_getmasterdata_v4_CI_filter_level'
   }
   try {
     const poolSQL = await sql.connect(dbConfig);
     const request = poolSQL.request();
     const errors = [];
 
     const [resultWorkstream, resultBPH, resultLocation, resultLevel] = await Promise.all([
       callStoredProcedureMsSQL(ctx, request, spWorkstream, { id, level, clientId, pageType }).catch((error) => {
         errors.push({ sp: 'spWorkstream', error });
         return null;
       }),
       callStoredProcedureMsSQL(ctx, request, spBPH, { id, level, clientId, pageType }).catch((error) => {
         errors.push({ sp: 'spBPH', error });
         return null;
       }),
       callStoredProcedureMsSQL(ctx, request, spLocation, { id, level, clientId, pageType }).catch((error) => {
         errors.push({ sp: 'spLocation', error });
         return null;
       }),
       callStoredProcedureMsSQL(ctx, request, spLevel, { id, level, clientId, pageType }).catch((error) => {
         errors.push({ sp: 'spLevel', error });
         return null;
       })
     ]);
 
     if (errors.length > 0) {
       const errorMessages = errors.map((e) => `Error in ${e.sp}: ${e.error.message || e.error}`);
       throw new Error(`Stored procedures failed:\n${errorMessages.join('\n')}`);
     }
 
   const masterData= {
     "locations": resultLocation?.recordsets[1] || null,
     "businessProcessHierarchy": resultBPH?.recordsets[1] || null,
     "workstreams": resultWorkstream?.recordsets[1] || null,
   }
 
   return {
     "levels": resultLevel?.recordsets[0] || null,
     "locations": resultLocation?.recordsets[0] || null,
     "workstreams": resultWorkstream?.recordsets[0] || null,
     "businessProcessHierarchy": resultBPH?.recordsets[0] || null,
     "level04Mapping": await createLevel04Mapping(masterData)
   };
   } catch (err) {
     console.error('Error in fetching master data:', err);
     throw new Error('Unable to fetch master data');
   }
 };

 const createLevel04Mapping = async (data) => {
        const level04Map = {};
        // Function to process workstreams
        const processWorkstreams = async () => {
          data.workstreams.forEach(workstream => {
            const { Level04Name, id, name, Level04UId } = workstream;
            const level04Key = Level04Name;  // Full Level04Name is the key

            if (!level04Map[level04Key]) {
              level04Map[level04Key] = {
                id: Level04UId,
                name: Level04Name?.split(" -> ").pop(),
                workstreams: [],
                locations: [],
                businessProcessHierarchy: []
              };
            }

            // Add the workstream to the corresponding Level04Name entry
            level04Map[level04Key].workstreams.push({ id, name });
          });

        };
        // Function to process locations
        const processLocations = async () => {
          data.locations.forEach(location => {
            const { Level04Name, id, name, level, Level04UId } = location;
            const level04Key = Level04Name;  // Full Level04Name is the key

            if (!level04Map[level04Key]) {
              level04Map[level04Key] = {
                id: Level04UId,
                name: Level04Name?.split(" -> ").pop(),
                workstreams: [],
                locations: [],
                businessProcessHierarchy: []
              };
            }

            // Add the location to the corresponding Level04Name entry
            level04Map[level04Key].locations.push({ id, name, level });
          });
        };

        // Function to process business process hierarchy        
        const processBusinessProcessHierarchy = async () => {
          data.businessProcessHierarchy.forEach(bph => {
            const { Level04Name, id, name, level, Level04UId } = bph;
            const level04Key = Level04Name;  // Full Level04Name is the key

            if (!level04Map[level04Key]) {
              level04Map[level04Key] = {
                id: Level04UId,
                name: Level04Name?.split(" -> ").pop(),
                workstreams: [],
                locations: [],
                businessProcessHierarchy: []
              };
            }

            level04Map[level04Key].businessProcessHierarchy.push({ id, name, level });
          });
        };

        // Run the processing functions in parallel
        await Promise.all([
          processWorkstreams(),
          processLocations(),
          processBusinessProcessHierarchy()
        ]);


        // Convert the grouped data into the required final structure
        return Object.keys(level04Map).map(level04Key => {
          const group = level04Map[level04Key];
          return {
            id: group.id,
            name: group.name,
            workstreams: group.workstreams.length > 0 ? group.workstreams : null,
            locations: group.locations.length > 0 ? group.locations : null,
            businessProcessHierarchy: group.businessProcessHierarchy.length > 0 ? group.businessProcessHierarchy : null
          };
        });
};


module.exports = {
  getMasterData,
  getRefData,
  getMasterDataV2,
  getMasterDataV3,
  getMasterDataV4,
  getMasterDataV5,
  createLevel04Mapping,
  getKey, groupedData,
  groupWorkstreams,
  groupBph,
  groupLocations,
  mergeLevel04LocBPHWorksteam,groupData
}
