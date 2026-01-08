const {
    middleware,
    InvalidParamError,
    BadRequestError,
    CustomError,
    InternalError,
    routeGuard,
    API_ROLES,
    convertToNewLine
} = require('@cp/common')
const { redis } = require('../redis')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const { errorMsg } = require('../config/constant')
const sequelize = require('../config/database')
const { getStakeholderDetails } = require('../services/stakeholder.service')
const {
    formatNumberWithLeadingZeros,
} = require('../utils/utlis')
const {
     getISSAndTGPSResultsV2,
} = require('../controller/StakeholderController')
const { getBearerToken } = require('../controller/CommonUtilsController')
const { NULL } = require('xlsx-populate/lib/FormulaError')
const { result } = require('lodash')

/**
 * Handles the HTTP request for getting stakeholder details.
 *
 * @param {object} context - The Azure Function context object.
 * @param {object} req - The HTTP request object.
 * @returns {Promise<void>} - A Promise that resolves when the request is handled.
 * @throws {CustomError} - If the response contains an error status.
 * @throws {DataNotFound} - If the level04 Id does not exist in the database.
 * @throws {InternalError} - If any other error occurs.
 */

const processToFormJson = async (data) => {
        const input = data.replace(/[\[\]]/g, '');
        const cleanedInput = input.replace(/^\||\|$/g, '');
        const entries = cleanedInput.split('|');
        const res = entries.map(entry => {
            const [id, name] = entry.split(',');
            return { id, name };
        });
        const result = JSON.stringify(res);
        return result;
}

const handler = async (context, req) => {
    try {
        const { id } = req.params
        const response = await getStakeholderDetails(id, context)
        const res = response[0][0] 
        if (res && res.error) {
            throw JSON.parse(res.error)[0]
        }
        else{
            response[0][0].personas = response[0][0].personas ?  await processToFormJson(response[0][0].personas): null
            response[0][0].location1 = response[0][0].location1 ?  await processToFormJson(response[0][0].location1): null
            response[0][0].location2 = response[0][0].location2 ?  await processToFormJson(response[0][0].location2): null
            response[0][0].location3 = response[0][0].location3 ?  await processToFormJson(response[0][0].location3): null
            response[0][0].organizations = response[0][0].organizations ?  await processToFormJson(response[0][0].organizations): null
            response[0][0].businessAreas = response[0][0].businessAreas ?  await processToFormJson(response[0][0].businessAreas): null
            response[0][0].subBusinessAreas = response[0][0].subBusinessAreas ?  await processToFormJson(response[0][0].subBusinessAreas): null
            response[0][0].workstreams = response[0][0].workstreams ?  await processToFormJson(response[0][0].workstreams): null
        }
        const finalResult = res ? await processData(context, response) : null
        context.res.body = {
            success: true,
            data: finalResult,
        }
    } catch (error) {
        if (error.status)
            throw new CustomError(error.message, error.status, {
                success: false,
                error: error.message,
            })
        throw new InternalError(error.message)
    }
}

async function getTSSandISSData(context, result) {
    const token = await getBearerToken(context)

    const [shgMap, tgpsMap] = await getISSAndTGPSResultsV2(
        token,
        result,
        context
    )

    const level04Obj = result[0][0]

    level04Obj.link =
        tgpsMap.get(level04Obj.stakeholderGroups) !== undefined
            ? tgpsMap.get(level04Obj.stakeholderGroups)[1]
            : null
    level04Obj.zoneMap =
        tgpsMap.get(level04Obj.stakeholderGroups) !== undefined
            ? tgpsMap.get(level04Obj.stakeholderGroups)[0]
            : null
    level04Obj.teamPerformance = shgMap.get(level04Obj.stakeholderGroupName)
        ? shgMap.get(level04Obj.stakeholderGroupName)
        : null
    level04Obj.issLink = null

    return level04Obj
}

const processData = async (context, res) => {
    const level04Details = await getTSSandISSData(context, res)

    return {
        level04: {
            name: level04Details.stakeholderGroupName,
            id: level04Details.stakeholderGroups,
        },
        level04Id:
            'SG-' + formatNumberWithLeadingZeros(level04Details.Level04Id),
        noOfEmployees: level04Details.numOfEmployees,
        influence: level04Details.influence,
        involvement: level04Details.involvement,
        ciPeople: level04Details.ciScorePeople,
        ciProcess: level04Details.ciScoreProcess,
        ciTechnology: level04Details.ciScoreTech,
        level01: JSON.parse(level04Details.organizations),
        level02: JSON.parse(level04Details.businessAreas),
        level03: JSON.parse(level04Details.subBusinessAreas),
        personas: JSON.parse(level04Details.personas),
        description: convertToNewLine(level04Details.description),
        motValueDrivers: convertToNewLine(level04Details.motivations),
        barriers: convertToNewLine(level04Details.barriers),
        location1: JSON.parse(level04Details.location1),
        location2: JSON.parse(level04Details.location2),
        location3: JSON.parse(level04Details.location3),
        link: level04Details.link,
        zoneMap: level04Details.zoneMap,
        teamPerformance: level04Details.teamPerformance,
        issLink: level04Details.issLink,
        noOfCILinked: level04Details.numLinkedCI,
        noOfLinkedComms: level04Details.numLinkedComms,
        workstreams: JSON.parse(level04Details.workstreams),
    }
}

const schema = joi.object().keys({
    id: joi.string().guid({ version: 'uuidv4' }).required(),
})

module.exports = middleware(
    [
        routeGuard([
            API_ROLES.Developer,
            API_ROLES.EnterpriseAdminEditor,
            API_ROLES.EnterpriseAdminViewer,
            API_ROLES.OrganizationEditor,
            API_ROLES.OrganizationViewer,
            API_ROLES.ProgramEditor,
            API_ROLES.ProgramViewer,
            API_ROLES.ProjectEditor,
            API_ROLES.ProjectViewer,
        ]),

        requestValidation(schema, {
            extractValidationContentFromRequest: (context, req) => req.params,
            transformErrorMessage: (message) => {
                if (message.includes(errorMsg.MUST_BE_VALID)) {
                    throw new InvalidParamError(message)
                } else {
                    throw new BadRequestError(message)
                }
            },
        }),
    ],
    handler,
    [],
    sequelize,
    redis
)
