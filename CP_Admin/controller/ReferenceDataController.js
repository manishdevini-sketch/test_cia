const sequelize = require('../config/database')
const constant = require('../config/constant')
const { CustomError, callStoredProcedure } = require('@cp/common')

/**
 * Function to get reference data
 * @param {*} id - program or project Id
 * @param {*} clientId
 * @param {*} level
 * @param {*} accessToken accessToken from headers
 * @returns {Array} It returns array of reference data
 */
const getReferenceData = async (id, clientId, level, ctx) => {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getorgreference',
      {
        ID: id,
        Level: level,
        ClientID: clientId,
      }
    )
    const groupedData = groupData(results)

    // if client Id not found in DB
    if (results?.[0]?.[0]?.ERROR === '404')
      throw new CustomError(constant.errorMsg.NOTFOUND, 404, {
        success: false,
        error: constant.errorMsg.NOTFOUND,
      })

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) throw new Error()

    const locationData = groupedData?.locations
      ? locationMapping(groupedData?.locations)
      : null
    const orgData = groupedData?.orgLevels
      ? organisationMapping(groupedData?.orgLevels)
      : null
    const languageData = groupedData?.languages
      ? dataMapping(groupedData?.languages, 'languages')
      : null
    const workstreamData = groupedData?.workstream
      ? dataMapping(groupedData?.workstream, 'workstreams')
      : null
    const PersonaData = groupedData?.persona
      ? personaDataMapping(groupedData?.persona, 'persona')
      : null
    const ProjectDependenciesData = groupedData?.projects
      ? projectsDataMapping(groupedData?.projects, 'projects')
      : null
    const ChannelData = groupedData?.channel
      ? channelDataMapping(groupedData?.channel, 'channel')
      : null
    const ContentTypeData = groupedData?.contentType
      ? contentTypeDataMapping(groupedData?.contentType, 'contentType')
      : null
    const ChangeImpactData = groupedData?.changeImpact
      ? changeImpactDataMapping(groupedData?.changeImpact, 'changeImpact')
      : null
    const BphData = groupedData?.bph ? bphdataMapping(groupedData?.bph) : null

    // On Success
    return {
      workstreams: workstreamData,
      locations: locationData,
      languages: languageData,
      orgLevels: orgData,
      personas: PersonaData,
      projectDependencies: ProjectDependenciesData,
      channels: ChannelData,
      changeImpacts: ChangeImpactData,
      contentTypes: ContentTypeData,
      businessProcessHierarchies: BphData,
    }
  } catch (error) {
    throw error
  }
}

const getReferenceDataV2 = async (id, clientId, level, ctx) => {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getorgreference_v2',
      {
        ID: id,
        Level: level,
        ClientID: clientId,
      }
    )
    const groupedData = groupData(results)

    // if client Id not found in DB
    if (results?.[0]?.[0]?.ERROR === '404')
      throw new CustomError(constant.errorMsg.NOTFOUND, 404, {
        success: false,
        error: constant.errorMsg.NOTFOUND,
      })

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) throw new Error()

    const locationData = groupedData?.locations
      ? locationMappingV2(groupedData?.locations)
      : null
    const orgData = groupedData?.orgLevels
      ? organisationMappingV2(groupedData?.orgLevels)
      : null
    const languageData = groupedData?.languages
      ? dataMapping(groupedData?.languages, 'languages')
      : null
    const workstreamData = groupedData?.workstream
      ? dataMapping(groupedData?.workstream, 'workstreams')
      : null
    const PersonaData = groupedData?.persona
      ? personaDataMapping(groupedData?.persona, 'persona')
      : null
    const ProjectDependenciesData = groupedData?.projects
      ? projectsDataMapping(groupedData?.projects, 'projects')
      : null
    const ChannelData = groupedData?.channel
      ? channelDataMapping(groupedData?.channel, 'channel')
      : null
    const ContentTypeData = groupedData?.contentType
      ? contentTypeDataMapping(groupedData?.contentType, 'contentType')
      : null
    const ChangeImpactData = groupedData?.changeImpact
      ? changeImpactDataMapping(groupedData?.changeImpact, 'changeImpact')
      : null
    const BphData = groupedData?.bph ? bphdataMapping(groupedData?.bph) : null

    // On Success
    return {
      workstreams: workstreamData,
      locations: locationData,
      languages: languageData,
      orgLevels: orgData,
      personas: PersonaData,
      projectDependencies: ProjectDependenciesData,
      channels: ChannelData,
      changeImpacts: ChangeImpactData,
      contentTypes: ContentTypeData,
      businessProcessHierarchies: BphData,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

// version 3
const getReferenceDataV3 = async (id, clientId, level, ctx) => {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getorgreference_v2',
      {
        ID: id,
        Level: level,
        ClientID: clientId,
      }
    )
    const groupedData = groupData(results)

    // if client Id not found in DB
    if (results?.[0]?.[0]?.ERROR === '404')
      throw new CustomError(constant.errorMsg.NOTFOUND, 404, {
        success: false,
        error: constant.errorMsg.NOTFOUND,
      })

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) throw new Error()

    const locationData = groupedData?.locations
      ? locationMappingV3(groupedData?.locations)
      : null
    const orgData = groupedData?.orgLevels
      ? organisationMappingV3(groupedData?.orgLevels)
      : null
    const languageData = groupedData?.languages
      ? dataMapping(groupedData?.languages, 'languages')
      : null
    const workstreamData = groupedData?.workstream
      ? dataMapping(groupedData?.workstream, 'workstreams')
      : null
    const PersonaData = groupedData?.persona
      ? personaDataMapping(groupedData?.persona, 'persona')
      : null
    const ProjectDependenciesData = groupedData?.projects
      ? projectsDataMapping(groupedData?.projects, 'projects')
      : null
    const ChannelData = groupedData?.channel
      ? channelDataMapping(groupedData?.channel, 'channel')
      : null
    const ContentTypeData = groupedData?.contentType
      ? contentTypeDataMapping(groupedData?.contentType, 'contentType')
      : null
    const ChangeImpactData = groupedData?.changeImpact
      ? changeImpactDataMapping(groupedData?.changeImpact, 'changeImpact')
      : null
    const BphData = groupedData?.bph ? bphdataMappingV3(groupedData?.bph) : null

    const OrgLevelsByClientData = groupedData?.orgLevelsByClient ? organizationMappingByClient(groupedData?.orgLevelsByClient) : null

    // On Success
    return {
      workstreams: workstreamData,
      location1: locationData,
      languages: languageData,
      level01: orgData,
      personas: PersonaData,
      projectDependencies: ProjectDependenciesData,
      channels: ChannelData,
      changeImpacts: ChangeImpactData,
      contentTypes: ContentTypeData,
      businessProcessHierarchy1: BphData,
      level01ByClient: OrgLevelsByClientData
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}


// version 4
const getReferenceDataV4 = async (id, clientId, level, ctx) => {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getorganizationreference',
      {
        ID: id,
        Level: level,
        ClientID: clientId,
      }
    )

    const groupedData = groupData(results)

    // if client Id not found in DB
    if (results?.[0]?.[0]?.ERROR === '404')
      throw new CustomError(constant.errorMsg.NOTFOUND, 404, {
        success: false,
        error: constant.errorMsg.NOTFOUND,
      })

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) throw new Error()

    /**
     * add level04mapping similar to filter-meta-data APi response
     * all the dependent functions : groupedDataV2,groupLocations,groupWorkstreams,groupBphV2 are re-used from MasterDataController
     */
    const ObjKey = Object.keys(results[0])
    const shgMappingsResultSet = results[0][ObjKey.length - 1].shgMappings != null ? JSON.parse(results[0][ObjKey.length - 1].shgMappings) : null
    const shgData = shgMappingsResultSet ? await groupedDataV2(shgMappingsResultSet) : null
    shgData?.forEach((obj) => {
      for (const key in obj) {
        if (Array.isArray(obj[key]) && obj[key].length === 0) {
          obj[key] = null
        }
      }
    });

    const locationData = groupedData?.locations
      ? locationMappingV3(groupedData?.locations)
      : null
    const orgData = groupedData?.orgLevels
      ? organisationMappingV3(groupedData?.orgLevels)
      : null
    const languageData = groupedData?.languages
      ? dataMapping(groupedData?.languages, 'languages')
      : null
    const workstreamData = groupedData?.workstream
      ? dataMapping(groupedData?.workstream, 'workstreams')
      : null
    const PersonaData = groupedData?.persona
      ? personaDataMapping(groupedData?.persona, 'persona')
      : null
    const ProjectDependenciesData = groupedData?.projects
      ? projectsDataMapping(groupedData?.projects, 'projects')
      : null
    const ChannelData = groupedData?.channel
      ? channelDataMapping(groupedData?.channel, 'channel')
      : null
    const ContentTypeData = groupedData?.contentType
      ? contentTypeDataMapping(groupedData?.contentType, 'contentType')
      : null
    const ChangeImpactData = groupedData?.changeImpact
      ? changeImpactDataMapping(groupedData?.changeImpact, 'changeImpact')
      : null
    const BphData = groupedData?.bph ? bphdataMappingV3(groupedData?.bph) : null

    const OrgLevelsByClientData = groupedData?.orgLevelsByClient ? organizationMappingByClient(groupedData?.orgLevelsByClient) : null

    // On Success
    return {
      workstreams: workstreamData,
      location1: locationData,
      languages: languageData,
      level01: orgData,
      personas: PersonaData,
      projectDependencies: ProjectDependenciesData,
      channels: ChannelData,
      changeImpacts: ChangeImpactData,
      contentTypes: ContentTypeData,
      businessProcessHierarchy1: BphData,
      level01ByClient: OrgLevelsByClientData,
      level04Mapping: shgData ? shgData : null,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const getReferenceDataV5 = async (id, clientId, level, ctx, pageType) => {
  try {
    const filterCondition = {...constant.filterParams};
    // Adjust parameters based on pageType
      if (pageType === constant.pageType.COMMUNICATION) {
        filterCondition.location1 = true;
        filterCondition.level01 = true;
        filterCondition.channels = true;
        filterCondition.contentTypes = true;
      } 
      else if (pageType === constant.pageType.CHANGEIMPACTV3) {
        filterCondition.level01 = true;
      }
      else if (pageType === constant.pageType.STAKEHOLDER) {
        filterCondition.level01 = true;
        filterCondition.level04Mapping = true;
      }
      else {
      Object.keys(filterCondition).forEach((key) => {
        filterCondition[key] = true; // Set all params to true
        });
      }

    // Call the stored procedure with the filter conditions    
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_get_masterdata',
      {
        ID: id,
        Level: level,
        ClientID: clientId,
        ...filterCondition
      }
    )

    const groupedData = groupData(results)

    // if client Id not found in DB
    if (results?.[0]?.[0]?.ERROR === '404')
      throw new CustomError(constant.errorMsg.NOTFOUND, 404, {
        success: false,
        error: constant.errorMsg.NOTFOUND,
      })

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) throw new Error()

    /**
     * add level04mapping similar to filter-meta-data APi response
     * all the dependent functions : groupedDataV2,groupLocations,groupWorkstreams,groupBphV2 are re-used from MasterDataController
     */
    const ObjKey = Object.keys(results[0])
    const shgMappingsResultSet = results[0][ObjKey.length - 1].shgMappings != null ? JSON.parse(results[0][ObjKey.length - 1].shgMappings) : null
    const shgData = shgMappingsResultSet ? await groupedDataV2(shgMappingsResultSet) : null
    shgData?.forEach((obj) => {
      for (const key in obj) {
        if (Array.isArray(obj[key]) && obj[key].length === 0) {
          obj[key] = null
        }
      }
    });

    const locationData = groupedData?.locations
      ? locationMappingV3(groupedData?.locations)
      : null
    const orgData = groupedData?.orgLevels
      ? organisationMappingV3(groupedData?.orgLevels)
      : null
    const languageData = groupedData?.languages
      ? dataMapping(groupedData?.languages, 'languages')
      : null
    const workstreamData = groupedData?.workstream
      ? dataMapping(groupedData?.workstream, 'workstreams')
      : null
    const PersonaData = groupedData?.persona
      ? personaDataMapping(groupedData?.persona, 'persona')
      : null
    const ProjectDependenciesData = groupedData?.projects
      ? projectsDataMapping(groupedData?.projects, 'projects')
      : null
    const ChannelData = groupedData?.channel
      ? channelDataMapping(groupedData?.channel, 'channel')
      : null
    const ContentTypeData = groupedData?.contentType
      ? contentTypeDataMapping(groupedData?.contentType, 'contentType')
      : null
    const ChangeImpactData = groupedData?.changeImpact
      ? changeImpactDataMapping2(groupedData?.changeImpact, 'changeImpact')
      : null
    const BphData = groupedData?.bph ? bphdataMappingV3(groupedData?.bph) : null

    const OrgLevelsByClientData = groupedData?.orgLevelsByClient ? organizationMappingByClient(groupedData?.orgLevelsByClient) : null

    // On Success
    return {
      workstreams: workstreamData,
      location1: locationData,
      languages: languageData,
      level01: orgData,
      personas: PersonaData,
      projectDependencies: ProjectDependenciesData,
      channels: ChannelData,
      changeImpacts: ChangeImpactData,
      contentTypes: ContentTypeData,
      businessProcessHierarchy1: BphData,
      level01ByClient: OrgLevelsByClientData,
      level04Mapping: shgData
    }
  } catch (error) {
    console.error(error)
    throw error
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
/**
 * method to get location data with location mappings
 * @param {*} data - query result
 * @returns {Array} It returns array of object for location hirerachy
 */
const locationMapping = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const { Location1UId, Location2UId, Location3UId } = item
    if (item.LocationLevel1) {
      groupedData[Location1UId] = groupedData[Location1UId] || {
        id: Location1UId,
        name: item.LocationLevel1,
        location2s: {},
      }
      const location1 = groupedData[Location1UId]

      location1.location2s[Location2UId] = location1.location2s[
        Location2UId
      ] || { id: Location2UId, name: item.LocationLevel2, location3s: [] }
      const location2 = location1.location2s[Location2UId]

      if (Location3UId) {
        location2.location3s.push({
          id: Location3UId,
          name: item.LocationLevel3,
        })
      }
    }
  })

  return Object.values(groupedData).map(({ id, name, location2s }) => ({
    id,
    name,
    lvl2: Object.values(location2s)
      .filter(({ id }) => id !== null) // Filter out level2 objects with id as null
      .map(({ id, name, location3s }) => ({
        id,
        name,
        lvl3: location3s,
      })),
  }))
}

const locationMappingV2 = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const { Location1UId, Location2UId, Location3UId } = item
    if (item.LocationLevel1) {
      groupedData[Location1UId] = groupedData[Location1UId] || {
        id: Location1UId,
        name: item.LocationLevel1,
        location2s: {},
      }
      const location1 = groupedData[Location1UId]

      location1.location2s[Location2UId] = location1.location2s[
        Location2UId
      ] || { id: Location2UId, name: item.LocationLevel2, location3s: [] }
      const location2 = location1.location2s[Location2UId]

      if (Location3UId) {
        location2.location3s.push({
          id: Location3UId,
          name: item.LocationLevel3,
        })
      }
    }
  })

  return Object.values(groupedData).map(({ id, name, location2s }) => ({
    id,
    name,
    level2: Object.values(location2s)
      .filter(({ id }) => id !== null) // Filter out level2 objects with id as null
      .map(({ id, name, location3s }) => ({
        id,
        name,
        level3: location3s,
      })),
  }))
}

const locationMappingV3 = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const { Location1UId, Location2UId, Location3UId } = item
    if (item.LocationLevel1) {
      groupedData[Location1UId] = groupedData[Location1UId] || {
        id: Location1UId,
        name: item.LocationLevel1,
        location2s: {},
      }
      const location1 = groupedData[Location1UId]

      location1.location2s[Location2UId] = location1.location2s[
        Location2UId
      ] || { id: Location2UId, name: item.LocationLevel2, location3s: [] }
      const location2 = location1.location2s[Location2UId]

      if (Location3UId) {
        location2.location3s.push({
          id: Location3UId,
          name: item.LocationLevel3,
        })
      }
    }
  })

  return Object.values(groupedData).map(({ id, name, location2s }) => ({
    id,
    name,
    location2: Object.values(location2s)
      .filter(({ id }) => id !== null) // Filter out level2 objects with id as null
      .map(({ id, name, location3s }) => ({
        id,
        name,
        location3: location3s,
      })),
  }))
}


/**
 * method to get organisation data with its mapping
 * @param {*} data - query result
 * @returns {Array} It returns array of object for organisation hirerachy
 */
const organisationMapping = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const { Level01UId, Level02UId, Level03UId, Level04UId } = item
    if (item.Level1) {
      groupedData[Level01UId] = groupedData[Level01UId] || {
        id: Level01UId,
        name: item.Level1,
        org2s: {},
      }
      const orglevel1 = groupedData[Level01UId]

      orglevel1.org2s[Level02UId] = orglevel1.org2s[Level02UId] || {
        id: Level02UId,
        name: item.Level2,
        org3s: {},
      }
      const orglevel2 = orglevel1.org2s[Level02UId]

      orglevel2.org3s[Level03UId] = orglevel2.org3s[Level03UId] || {
        id: Level03UId,
        name: item.Level3,
        org4s: [],
      }
      const orglevel3 = orglevel2.org3s[Level03UId]

      if (Level04UId) {
        orglevel3.org4s.push({ id: Level04UId, name: item.Level4 })
      }
    }
  })

  return Object.values(groupedData).map(({ id, name, org2s }) => ({
    id,
    name,
    lvl2: Object.values(org2s)
      .filter(({ id }) => id !== null) // Filter out level2 objects with id as null
      .map(({ id, name, org3s }) => ({
        id,
        name,
        lvl3: Object.values(org3s)
          .filter(({ id }) => id !== null) // Filter out level3 objects with id as null
          .map(({ id, name, org4s }) => ({
            id,
            name,
            lvl4: org4s,
          })),
      })),
  }))
}

const organisationMappingV2 = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const { Level01UId, Level02UId, Level03UId, Level04UId, personaId, Level1, Level2, Level3, Level4, name } = item

    if (!Level1) return

    const orglevel1 = groupedData[Level01UId] = groupedData[Level01UId] || { id: Level01UId, name: Level1, org2s: {} }

    if (!Level02UId) return
    const orglevel2 = orglevel1.org2s[Level02UId] = orglevel1.org2s[Level02UId] || { id: Level02UId, name: Level2, org3s: {} }

    if (!Level03UId) return
    const orglevel3 = orglevel2.org3s[Level03UId] = orglevel2.org3s[Level03UId] || { id: Level03UId, name: Level3, org4s: {} }

    if (!Level04UId) return
    const orglevel4 = orglevel3.org4s[Level04UId] = orglevel3.org4s[Level04UId] || { id: Level04UId, name: Level4, personas: [] }

    if (personaId) {
      orglevel4.personas.push({ personaId, name })
    }
  })

  const mapLevels = (levels) => {
    const mappedLevels = Object.values(levels).map(({ id, name, org2s }) => {
      const level2 = Object.values(org2s).map(({ id, name, org3s }) => {
        const level3 = Object.values(org3s).map(({ id, name, org4s }) => {
          const level4 = Object.values(org4s).map(({ id, name, personas }) => ({ id, name, personas: personas.length > 0 ? personas : null }))
          return { id, name, level4: level4.length > 0 ? level4 : null }
        })
        return { id, name, level3: level3.length > 0 ? level3 : null }
      })
      return { id, name, level2: level2.length > 0 ? level2 : null }
    })
    return mappedLevels.length > 0 ? mappedLevels : null
  }

  return mapLevels(groupedData)
}

const organisationMappingV3 = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const { Level01UId, Level02UId, Level03UId, Level04UId, personaId, Level1, Level2, Level3, Level4, name } = item

    if (!Level1) return

    const orglevel1 = groupedData[Level01UId] = groupedData[Level01UId] || { id: Level01UId, name: Level1, org2s: {} }

    if (!Level02UId) return
    const orglevel2 = orglevel1.org2s[Level02UId] = orglevel1.org2s[Level02UId] || { id: Level02UId, name: Level2, org3s: {} }

    if (!Level03UId) return
    const orglevel3 = orglevel2.org3s[Level03UId] = orglevel2.org3s[Level03UId] || { id: Level03UId, name: Level3, org4s: {} }

    if (!Level04UId) return
    const orglevel4 = orglevel3.org4s[Level04UId] = orglevel3.org4s[Level04UId] || { id: Level04UId, name: Level4, personas: [] }

    if (personaId) {
      orglevel4.personas.push({ id: personaId, name })
    }
  })

  const mapLevels = (levels) => {
    const mappedLevels = Object.values(levels).map(({ id, name, org2s }) => {
      const level2 = Object.values(org2s).map(({ id, name, org3s }) => {
        const level3 = Object.values(org3s).map(({ id, name, org4s }) => {
          const level4 = Object.values(org4s).map(({ id, name, personas }) => ({ id, name, personas: personas.length > 0 ? personas : null }))
          return { id, name, level04: level4.length > 0 ? level4 : null }
        })
        return { id, name, level03: level3.length > 0 ? level3 : null }
      })
      return { id, name, level02: level2.length > 0 ? level2 : null }
    })
    return mappedLevels.length > 0 ? mappedLevels : null
  }

  return mapLevels(groupedData)
}
/**
 * 
 * @param {*} data 
 * @returns This will return the organization mapping by client
 */
const organizationMappingByClient = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const { organizationUId, businessAreaUId, subbusinessAreaUId, organization, businessArea, subbusinessArea } = item

    if (!organizationUId) return

    const orglevel1 = groupedData[organizationUId] = groupedData[organizationUId] || { id: organizationUId, name: organization, org2s: {} }

    if (!businessAreaUId) return
    const orglevel2 = orglevel1.org2s[businessAreaUId] = orglevel1.org2s[businessAreaUId] || { id: businessAreaUId, name: businessArea, org3s: {} }

    if (!subbusinessAreaUId) return
    orglevel2.org3s[subbusinessAreaUId] = orglevel2.org3s[subbusinessAreaUId] || { id: subbusinessAreaUId, name: subbusinessArea }
  })

  const mapLevels = (levels) => {
    const mappedLevels = Object.values(levels).map(({ id, name, org2s }) => {
      const level2 = Object.values(org2s).map(({ id, name, org3s }) => {
        const level3 = Object.values(org3s).map(({ id, name }) => ({ id, name }))
        return { id, name, level03: level3.length > 0 ? level3 : null }
      })
      return { id, name, level02: level2.length > 0 ? level2 : null }
    })
    return mappedLevels.length > 0 ? mappedLevels : null
  }
  return mapLevels(groupedData)
}


const dataMapping = (data, type) => {
  // Create a mapping object
  const returnData = []

  // Convert ClientLanguageMapUId to id and name
  data.forEach((item) => {
    const id =
      type === 'languages'
        ? item.ClientLanguageMapUId
        : item.ProjectWorkStreamMapUId // You can use a different logic to generate ids
    const name =
      type === 'languages'
        ? item.LanguageName.trim()
        : item.WorkStreamName.trim() // Remove leading/trailing whitespaces

    // Store the mapping
    returnData.push({ id, name })
  })
  return returnData
}

/**
 * method to get persona data with its mapping
 * @param {*} data - query result
 * @param {*} type - is persona
 * @returns {Array} It returns array of object for persona data
 */

const personaDataMapping = (data, type) => {
  // Create a mapping object
  const returnData = []

  // Convert Level04PersonaMapUId to id and name
  data.forEach((item) => {
    let id, name
    if (type === 'persona' && item.Level04PersonaMapUId.length > 0) {
      id = item.Level04PersonaMapUId
      name = item.PersonaName.trim()
    }
    // Store the mapping
    returnData.push({ id, name })
  })
  return returnData
}

/**
 * method to get projectdependencies data with its mapping
 * @param {*} data - query result
 * @param {*} type - is projects
 * @returns {Array} It returns array of object for projectdependencies data
 */

const projectsDataMapping = (data, type) => {
  // Create a mapping object
  const returnData = []

  // Convert ProjectDependencies to id and name
  data.forEach((item) => {
    let id, name

    if (type === 'projects') {
      id = item.ProjectDependencies
      name = item.Name.trim()
    }

    // Store the mapping
    returnData.push({ id, name })
  })
  return returnData
}

/**
 * method to get channel data with its mapping
 * @param {*} data - query result
 * @param {*} type - is channel
 * @returns {Array} It returns array of object for channel data
 */

const channelDataMapping = (data, type) => {
  // Create a mapping object
  const returnData = []

  data.forEach((item) => {
    let id, name

    if (type === 'channel') {
      id = item.ChannelUID
      name = item.ChannelName.trim()
    }
    // Store the mapping
    returnData.push({ id, name })
  })
  return returnData
}

/**
 * method to get contentType data with its mapping
 * @param {*} data - query result
 * @param {*} type - is contentType
 * @returns {Array} It returns array of object for contentType data
 */

const contentTypeDataMapping = (data, type) => {
  // Create a mapping object
  const returnData = []

  data.forEach((item) => {
    let id, name

    if (type === 'contentType') {
      id = item.ContenttypeUID
      name = item.ContentTypeName.trim()
    }
    // Store the mapping
    returnData.push({ id, name })
  })
  return returnData
}

/**
 * method to get changeImpact data with its mapping used by master-data V4
 * @param {*} data - query result
 * @param {*} type - is changeImpact
 * @returns {Array} It returns array of object for changeImpact data
 */

const changeImpactDataMapping = (data, type) => {
  // Create a mapping object
  const returnData = []

  // Convert ClientLanguageMapUId to id and name
  data.forEach((item) => {
    let id, name

    if (type === 'changeImpact') {
      id = item.ChangeImpactUId
      name = item.Title.trim()
      
    }

    // Store the mapping
    returnData.push({ id, name})
  })
  return returnData
}

/**
 * method to get changeImpact data and status with its mapping used by master-data V5
 * @param {*} data - query result
 * @param {*} type - is changeImpact
 * @returns {Array} It returns array of object for changeImpact data
 */

const changeImpactDataMapping2 = (data, type) => {
  // Create a mapping object
  const returnData = []

  // Convert ClientLanguageMapUId to id and name
  data.forEach((item) => {
    let id, name, status

    if (type === 'changeImpact') {
      id = item.ChangeImpactUId
      name = item.Title.trim(),
      status = item.ChangeImpactStatus
    }

    // Store the mapping
    returnData.push({ id, name, status })
  })
  return returnData
}

/**
 * method to get BPH data with bph mappings
 * @param {*} data - query result
 * @returns {Array} It returns array of object for BPH hirerachy
 */

const bphdataMapping = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const {
      BussinessProcessLevel1UId,
      BussinessProcessLevel2UId,
      BussinessProcessLevel3UId,
    } = item
    if (item.BussinessProcessLevel1) {
      groupedData[BussinessProcessLevel1UId] = groupedData[
        BussinessProcessLevel1UId
      ] || {
        id: BussinessProcessLevel1UId,
        name: item.BussinessProcessLevel1,
        level2s: {},
      }
      const level1 = groupedData[BussinessProcessLevel1UId]

      level1.level2s[BussinessProcessLevel2UId] = level1.level2s[
        BussinessProcessLevel2UId
      ] || {
        id: BussinessProcessLevel2UId,
        name: item.BussinessProcessLevel2,
        level3s: [],
      }
      const level2 = level1.level2s[BussinessProcessLevel2UId]

      if (BussinessProcessLevel3UId) {
        level2.level3s.push({
          id: BussinessProcessLevel3UId,
          name: item.BussinessProcessLevel3,
        })
      }
    }
  })

  return Object.values(groupedData).map(({ id, name, level2s }) => ({
    id,
    name,
    bph2:
      Object.keys(level2s).length === 0
        ? null
        : Object.values(level2s)
          .filter(({ id }) => id !== null) // Filter out bph2 objects with id as null
          .map(({ id, name, level3s }) => ({
            id,
            name,
            bph3: level3s.length !== 0 ? level3s : null,
          })),
  }))
}

const bphdataMappingV3 = (data) => {
  const groupedData = {}
  data.forEach((item) => {
    const {
      BussinessProcessLevel1UId,
      BussinessProcessLevel2UId,
      BussinessProcessLevel3UId,
    } = item
    if (item.BussinessProcessLevel1) {
      groupedData[BussinessProcessLevel1UId] = groupedData[
        BussinessProcessLevel1UId
      ] || {
        id: BussinessProcessLevel1UId,
        name: item.BussinessProcessLevel1,
        level2s: {},
      }
      const level1 = groupedData[BussinessProcessLevel1UId]

      level1.level2s[BussinessProcessLevel2UId] = level1.level2s[
        BussinessProcessLevel2UId
      ] || {
        id: BussinessProcessLevel2UId,
        name: item.BussinessProcessLevel2,
        level3s: [],
      }
      const level2 = level1.level2s[BussinessProcessLevel2UId]

      if (BussinessProcessLevel3UId) {
        level2.level3s.push({
          id: BussinessProcessLevel3UId,
          name: item.BussinessProcessLevel3,
        })
      }
    }
  })

  return Object.values(groupedData).map(({ id, name, level2s }) => ({
    id,
    name,
    businessProcessHierarchy2:
      Object.keys(level2s).length === 0
        ? null
        : Object.values(level2s)
          .filter(({ id }) => id !== null) // Filter out bph2 objects with id as null
          .map(({ id, name, level3s }) => ({
            id,
            name,
            businessProcessHierarchy3: level3s.length !== 0 ? level3s : null,
          })),
  }))
}
/**
 * grouping SP query result set based on keys
 * @param {*} results - query result
 * @returns {Array} It returns array of object for each option - locations, workstream, languages & org levels
 */

const getKey = (item) => {
  if (item.WorkStreamName) {
    return 'workstream'
  }
  if (item.Location1UId) {
    return 'locations'
  }
  if (item.LanguageName) {
    return 'languages'
  }
  if (item.PersonaName) {
    return 'persona'
  }
  if (item.ProjectDependencies) {
    return 'projects'
  }
  if (item.ChannelUID) {
    return 'channel'
  }
  if (item.ContenttypeUID) {
    return 'contentType'
  }
  if (item.ChangeImpactUId) {
    return 'changeImpact'
  }
  if (item.BussinessProcessLevel1UId) {
    return 'bph'
  }
  if (item.organization) {
    return 'orgLevelsByClient'
  }
  return 'orgLevels'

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

module.exports = {
  getReferenceData,
  getReferenceDataV2,
  getReferenceDataV3,
  getReferenceDataV4,
  getReferenceDataV5
}
