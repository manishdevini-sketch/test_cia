const sequelize = require('../config/database')
const {
    CustomError,
    callStoredProcedure,
    InternalError,
    DataNotFound,
} = require('@cp/common')
const { getClientLabels } = require('../controller/StakeholderController')
const {
    getReferenceData,
} = require('../controller/StakeholderMasterDataController')
const { getBlockBlobClient } = require('../utils/blob-client')
const constant = require('../config/constant')
const xlsxPopulate = require('xlsx-populate')
const _ = require('lodash')
const { asyncAwaitHandler } = require('../utils/async-await-handler')
const { redis } = require('../redis')
const { stakeholderTemplateRedisKey } = require('../utils/redis-key')
const moment = require('moment')
const mssqlDB = require('../config/mssqldatabase');

const getStakeholderDownloadData = async (id, level, userInfoUid, ctx) => {
    let isExisting = null

    if (level === constant.Ids_Level_Program) {
        const { error, response } = await asyncAwaitHandler(
            sequelize.query('Select * from Program where ProgramUId=:id', {
                replacements: { id },
            })
        )
        if (error) {
            throw new InternalError('Error retrieving program data from DB')
        }
        isExisting = response
    } else if (level === constant.Ids_Level_Project) {
        const { error, response } = await asyncAwaitHandler(
            sequelize.query('Select * from Project where ProjectUId=:id', {
                replacements: { id },
            })
        )
        if (error) {
            throw new InternalError('Error retrieving project data from DB')
        }
        isExisting = response
    }

    if (isExisting && isExisting[0]?.length > 0) {
        const results = await callStoredProcedure(
            ctx,
            sequelize,
            'usp_getlevel04data',
            {
                Id: id,
                Level: level,
                UserInfoUId: userInfoUid,
            }
        )

        if (results?.[0]?.[0]?.ErrorMessage) {
            throw new InternalError(
                'Error Received from DB Stored Procedure: ' +
                    results[0][0].ErrorMessage
            )
        }
        return JSON.parse(results[0][0].level04TableJSON) ?? null
    } else {
        throw new DataNotFound('Id does not exist in DB')
    }
}

const getTemplateStakeholderData = async (level, id, userInfoUid, ctx) => {
    try {
        let isExisting = null

        if (level === constant.Ids_Level_Program) {
            isExisting = await sequelize.query(
                `Select * from Program where ProgramUId='${id}'`
            )
        } else if (level === constant.Ids_Level_Project) {
            isExisting = await sequelize.query(
                `Select * from Project where ProjectUId='${id}'`
            )
        }

        if (isExisting && isExisting[0].length > 0) {
            const results = await callStoredProcedure(
                ctx,
                sequelize,
                'usp_getlevel04data_template',
                {
                    Id: id,
                    Level: level,
                    UserInfoUId: userInfoUid,
                }
            )
            const shgLoc= await callStoredProcedure(
                ctx,
                sequelize,
                'usp_getlevel04dataLocationUID',
                {
                    Id: id,
                    Level: level,
                    UserInfoUId: userInfoUid,
                }
            )
            let combinedResult=null;
            if(results[0][0].level04TableJSON)
            {
                const shgLocParse=shgLoc[0][0].level04TableJSON?JSON.parse(shgLoc[0][0].level04TableJSON):null;
                if(shgLocParse)
                {
                    combinedResult = JSON.parse(results[0][0].level04TableJSON).map(item => {
                    // Find the matching object in level04LocationJSON
                    const location = shgLocParse.find(loc => loc.level04UId === item.level04UId);
                    
                    // Combine both objects by adding `shgloc` from the location array to the item
                    if (location) {
                    
                    return { ...item, shgloc: location.SHGLocjson };
                    }
                    
                    // If no matching location is found, return the item as is (without `shgloc`)
                    return item;
                });
             }
             else combinedResult=JSON.parse(results[0][0].level04TableJSON)
            }
              return combinedResult
           
        } else {
            throw new CustomError('Id does not exist in DB', 404, 'Not Found')
        }
    } catch (error) {
        throw error
    }
}

const masterDataWriting = async (blobData, masterData, projectName) => {
    const workbookTemplate = await xlsxPopulate.fromDataAsync(blobData)
    // Writing the master data
    const masterDataSheet = workbookTemplate.sheet('masterData')
    const masterDataIndex = 2

    // Location1 and Location2
    if (masterData?.locations1 && masterData.locations1.length > 0) {
        const rangeData = masterDataSheet.range(
            `G${masterDataIndex}:H${masterData.locations1.length + masterDataIndex}`
        )
        rangeData.value(masterData.locations1)
    }

    // Location1 and Location2
    if (masterData?.locations2 && masterData.locations2.length > 0) {
        const rangeData = masterDataSheet.range(
            `I${masterDataIndex}:J${masterData.locations2.length + masterDataIndex}`
        )
        rangeData.value(masterData.locations2)
    }

    // Level3Map and Level4
    if (masterData?.level3list && masterData.level3list.length > 0) {
        const rangeData = masterDataSheet.range(
            `K${masterDataIndex}:K${masterData.level3list.length + masterDataIndex}`
        )
        rangeData.value(masterData.level3list)
    }
    masterDataSheet.cell(`L${masterDataIndex}`).value(projectName)
    // locationUid
    if (masterData?.LocationUId && masterData.LocationUId.length > 0) {
        const rangeData = masterDataSheet.range(
            `Q${masterDataIndex}:R${masterData.LocationUId.length + masterDataIndex}`
        )
        rangeData.value(masterData.LocationUId)
    }

    // lowestLocation
    if (masterData?.lowestlocation && masterData.lowestlocation.length > 0) {
        const rangeData = masterDataSheet.range(
            `M${masterDataIndex}:P${masterData.lowestlocation.length + masterDataIndex}`
        )
        rangeData.value(masterData.lowestlocation)
    }
    return await workbookTemplate.outputAsync()
}

const templateExport = async (
    { clientId, id, userInfoUId, projectName },
    ctx
) => {
    try {
        let fileBuffer = await redis.get(
            stakeholderTemplateRedisKey(clientId, id),
            { returnBuffers: true }
        )

        if (!fileBuffer) {
            // Get Stakeholder data from DB
            const data = await getTemplateStakeholderData(
                constant.Ids_Level_Project,
                id,
                userInfoUId,
                ctx
            )
            // Get customize labels from DB
            const labels = await getClientLabels(clientId)
            // Get master data from DB
            const masterData = await getReferenceData(
                id,
                clientId,
                constant.Ids_Level_Project,
                ctx
            )
            // Instance of blob storage
            const blobServiceClient = getBlockBlobClient()
            // Get template file on blob storage
            const containerCsvDownloadClient =
                blobServiceClient.getContainerClient(
                    constant.CONTAINER_NAMES.Template
                )
            const blockBlobCSVDownloadClient =
                containerCsvDownloadClient.getBlockBlobClient(
                    constant.TemplateName
                )

            const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

            // Master data writing on template file
            const blobWithMasterData = await masterDataWriting(
                blobData,
                masterData,
                projectName
            )
            const workbookTemplate =
                await xlsxPopulate.fromDataAsync(blobWithMasterData)

            // Access the desired sheet
            const templateSheet = workbookTemplate.sheet('Template')
            const instructionSheet = workbookTemplate.sheet('Instructions')

            // Indexes to write on sheet
            const dataIndex = 3
            const headerIndex = 2
            const instructionLetter = 'B'

            // Write customize label headers
            const headerMapping = {
                Level03: {
                    letter: 'D',
                    property: labels[constant.CLIENT_LABEL.Level03],
                },
                Level04: {
                    letter: 'C',
                    property:
                        labels[
                            constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD
                        ],
                },
                LocationLevel01: {
                    letter: 'J',
                    property: labels[constant.LOCATION_LEVEL.Location1],
                },
                LocationLevel02: {
                    letter: 'K',
                    property: labels[constant.LOCATION_LEVEL.Location2],
                },
                LocationLevel03: {
                    letter: 'L',
                    property: labels[constant.LOCATION_LEVEL.Location3],
                },
            }

            const instructionMapping = {
                Level03: {
                  letter: `${instructionLetter}26`,
                  property: labels[constant.CLIENT_LABEL.Level03],
                },
                Level04: {
                  letter: `${instructionLetter}25`,
                  property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
                },
                LocationLevel01: {
                  letter: `${instructionLetter}33`,
                  property: labels[constant.LOCATION_LEVEL.Location1],
                },
                LocationLevel02: {
                  letter: `${instructionLetter}34`,
                  property: labels[constant.LOCATION_LEVEL.Location2],
                },
                LocationLevel03: {
                  letter: `${instructionLetter}35`,
                  property: labels[constant.LOCATION_LEVEL.Location3],
                },
            }

            Object.keys(instructionMapping).forEach((v) => {
                instructionSheet
                  .cell(`${instructionMapping[v].letter}`)
                  .value(instructionMapping[v].property)
              })
            
            Object.keys(headerMapping).forEach((v) => {
                templateSheet
                    .cell(`${headerMapping[v].letter}${headerIndex}`)
                    .value(headerMapping[v].property)
            })

            if (data && data.length > 0) {
                const rangeData = templateSheet.range(
                    `B${dataIndex}:N${data.length + dataIndex}`
                )
                rangeData.value(_.map(data, _.values))
            }

            // Save the updated workbook
            fileBuffer = await workbookTemplate.outputAsync()

            redis.set(stakeholderTemplateRedisKey(clientId, id), fileBuffer)
        }
        return { fileBuffer }
    } catch (error) {
        console.error(error)
        throw error
    }
}

const templateExportV2 = async ({ clientId, id, userInfoUId, projectName, programName },
    ctx) => {
    try {
        let fileBuffer = await redis.get(
            stakeholderTemplateRedisKey(clientId, id),
            { returnBuffers: true }
        )

        if (!fileBuffer) {
            // Get Stakeholder data from DB
            const data = await getTemplateStakeholderData(
                constant.Ids_Level_Project,
                id,
                userInfoUId,
                ctx
            )
            // Get customize labels from DB
            const labels = await getClientLabels(clientId)
            // Get master data from DB
            const masterData = await getReferenceData(
                id,
                clientId,
                constant.Ids_Level_Project,
                ctx
            )

            const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
            const lowestLocRes = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);

            // Instance of blob storage
            const blobServiceClient = getBlockBlobClient()
            // Get template file on blob storage
            const containerCsvDownloadClient =
                blobServiceClient.getContainerClient(
                    constant.CONTAINER_NAMES.Template
                )
            const blockBlobCSVDownloadClient =
                containerCsvDownloadClient.getBlockBlobClient(
                    constant.TemplateName
                )

            const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

            // Master data writing on template file
            const blobWithMasterData = await masterDataWriting(
                blobData,
                masterData,
                projectName
            )
            const workbookTemplate =
                await xlsxPopulate.fromDataAsync(blobWithMasterData)

            // Access the desired sheet
            const templateSheet = workbookTemplate.sheet('Template_Stakeholders')
            const definitionsSheet = workbookTemplate.sheet('Definitions')
            const exampleSheet = workbookTemplate.sheet('Template Examples_Stakeholders')

            // Indexes to write on sheet
            const dataIndex = 5
            const headerIndex = 4
            const instructionLetter = 'B'
            const programProjectRange = '1'
            const dateFormat = 'DD-MMM-YYYY'

            // Write customize label headers
            const headerTemplateMapping = {
                Level03: {
                    letter: 'G',
                    property: labels[constant.CLIENT_LABEL.Level03],
                },
                Level04: {
                    letter: 'F',
                    property:
                        labels[
                            constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD
                        ],
                },
                StakeholderID: {
                    letter: 'D',
                    property:constant.StakeholderGroup.Stakeholder_ID,
                },
                ActionType: {
                    letter: 'E',
                    property:constant.StakeholderGroup.Action_Type,
                }
            }

            if(lowestLocRes[0]?.LowestLocation === 1) {
                headerTemplateMapping.LocationLevel01 = {
                  letter: 'M',
                  property: labels[constant.LOCATION_LEVEL.Location1],
                }
            }
        
            if(lowestLocRes[0]?.LowestLocation === 2) {
                headerTemplateMapping.LocationLevel02 = {
                  letter: 'M',
                  property: labels[constant.LOCATION_LEVEL.Location2],
                }
            }
        
            if(lowestLocRes[0]?.LowestLocation === 3) {
                headerTemplateMapping.LocationLevel03 = {
                  letter: 'M',
                  property: labels[constant.LOCATION_LEVEL.Location3],
                }
            }

            const headerExampleMapping = {
                Level03: {
                    letter: 'F',
                    property: labels[constant.CLIENT_LABEL.Level03],
                },
                Level04: {
                    letter: 'E',
                    property:
                        labels[
                            constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD
                        ],
                },
                StakeholderID: {
                    letter: 'C',
                    property:constant.StakeholderGroup.Stakeholder_ID,
                },
                ActionType: {
                    letter: 'D',
                    property:constant.StakeholderGroup.Action_Type,
                }

            }

            if(lowestLocRes[0]?.LowestLocation === 1) {
                headerExampleMapping.LocationLevel01 = {
                  letter: 'L',
                  property: labels[constant.LOCATION_LEVEL.Location1],
                }
            }
              if(lowestLocRes[0]?.LowestLocation === 2) {
                headerExampleMapping.LocationLevel02 = {
                  letter: 'L',
                  property: labels[constant.LOCATION_LEVEL.Location2],
                }
            }
              if(lowestLocRes[0]?.LowestLocation === 3) {
                headerExampleMapping.LocationLevel03 = {
                  letter: 'L',
                  property: labels[constant.LOCATION_LEVEL.Location3],
                }
            }

            const definitionsMapping = {
                Level03: {
                  letter: `${instructionLetter}9`,
                  property: labels[constant.CLIENT_LABEL.Level03],
                },
                Level04: {
                  letter: `${instructionLetter}8`,
                  property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
                },
        
                ActionType: {
                    letter:  `${instructionLetter}7`,
                    property:constant.StakeholderGroup.Action_Type,
                }
            }

            if(lowestLocRes[0]?.LowestLocation === 1) {
                definitionsMapping.LocationLevel01 = {
                  letter: `${instructionLetter}15`,
                  property: labels[constant.LOCATION_LEVEL.Location1],
                }
              }
              if(lowestLocRes[0]?.LowestLocation === 2) {
                definitionsMapping.LocationLevel02 = {
                  letter: `${instructionLetter}15`,
                  property: labels[constant.LOCATION_LEVEL.Location2],
                }
              }
              if(lowestLocRes[0]?.LowestLocation === 3) {
                definitionsMapping.LocationLevel03 = {
                  letter: `${instructionLetter}15`,
                  property: labels[constant.LOCATION_LEVEL.Location3],
                }
              }

            templateSheet.cell(`B${programProjectRange}`).value(`${programName} | ${projectName} | File Downloaded ${moment().format(dateFormat)}`)
            exampleSheet.cell(`A${programProjectRange}`).value(`${programName} | ${projectName} | File Downloaded ${moment().format(dateFormat)}`)
            
            Object.keys(definitionsMapping).forEach((v) => {
                definitionsSheet
                  .cell(`${definitionsMapping[v].letter}`)
                  .value(definitionsMapping[v].property)
              })
            
            Object.keys(headerTemplateMapping).forEach((v) => {
                templateSheet
                    .cell(`${headerTemplateMapping[v].letter}${headerIndex}`)
                    .value(headerTemplateMapping[v].property)
            })

            Object.keys(headerExampleMapping).forEach((v) => {
                exampleSheet
                    .cell(`${headerExampleMapping[v].letter}${headerIndex}`)
                    .value(headerExampleMapping[v].property)
            })

            if (lowestLocRes[0]?.LowestLocation === 1) {
                templateSheet.cell(`M2`).value('What is the main location of this group?')
                exampleSheet.cell(`L2`).value('What is the main location of this group?')
                definitionsSheet.cell(`C15`).value('Identifies primary geographical region of the group')
                definitionsSheet.cell(`D15`).value('Coordinates regional strategies or tailors communication for broader audiences')
                definitionsSheet.cell(`G15`).value(`What is the main location of this group?\nList of locations (${labels[constant.LOCATION_LEVEL.Location1]})`)
                definitionsSheet.cell(`G15`).style("wrapText", true);
                const rangeData = exampleSheet.range(`L5:L9`)
                rangeData.value('Asia')
            }
            if (lowestLocRes[0]?.LowestLocation === 2) {
                templateSheet.cell(`M2`).value('What is the secondary location of this group?')
                exampleSheet.cell(`L2`).value('What is the secondary location of this group?')
                definitionsSheet.cell(`C15`).value('Refines location data to a secondary level')
                definitionsSheet.cell(`D15`).value('Provides insights for more localized engagement strategies')
                definitionsSheet.cell(`G15`).value(`What is the secondary location of this group?\nList of locations (${labels[constant.LOCATION_LEVEL.Location2]})`)
                definitionsSheet.cell(`G15`).style("wrapText", true);
                const rangeData = exampleSheet.range(`L5:L9`)
                rangeData.value('Asia/India')
            }
            if (lowestLocRes[0]?.LowestLocation === 3) {
                templateSheet.cell(`M2`).value('What is the detailed location of this group?')
                exampleSheet.cell(`L2`).value('What is the detailed location of this group?')
                definitionsSheet.cell(`C15`).value('Specifies the most detailed geographical breakdown')
                definitionsSheet.cell(`D15`).value('Useful for localized action plans and resource distribution')
                definitionsSheet.cell(`G15`).value(`What is the detailed location of this group?\nList of locations (${labels[constant.LOCATION_LEVEL.Location3]})`)
                definitionsSheet.cell(`G15`).style("wrapText", true);
                const rangeData = exampleSheet.range(`L5:L9`)
                rangeData.value('Asia/India/Mumbai')
            }

            if (data && data.length > 0) {
                const rangeData = templateSheet.range(
                    `C${dataIndex}:P${data.length + dataIndex}`
                )
                rangeData.value(_.map(data, _.values))
            }

            // Save the updated workbook
            fileBuffer = await workbookTemplate.outputAsync()

            redis.set(stakeholderTemplateRedisKey(clientId, id), fileBuffer)
        }
        return { fileBuffer }
    } catch (error) {
        console.error(error)
        throw error
    }
}

const insertBulkDownloadHistory = async (ctx, sequelize, id, userInfoUid) => {
    // add download entry in bulk history table
    await callStoredProcedure(ctx, sequelize, 'usp_insertbulkhistorydata', {
        Id: id,
        Level: constant.Ids_Level_Project,
        UserInfoUId: userInfoUid,
        type: 'Stakeholder',
        ProjectId: id,
    })
}

module.exports = {
    getStakeholderDownloadData,
    templateExport,
    insertBulkDownloadHistory,
    masterDataWriting,
    templateExportV2
}
