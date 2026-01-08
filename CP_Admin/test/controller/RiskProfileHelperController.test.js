const { shgProjectMap, clientLevelMap, programLevelMap, projectLevelMap, calculateRiskProfileAndPrepareResponse } = require("../../controller/RiskProfileHelperController");

describe("RiskProfileHelperController", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("Success Scenario - shgProjectMap does not contains Level04UId ", async () => {
        const shgpProjectMap = new Map();
        shgpProjectMap.set('ADC3268-FDE2-4C53-9E3A-F77752393D34', 'ADC3268-FDE2-4C53-9E3A-F77752393D00');

        const cliendShgArr = [{
            Level04UId: "BCC3268-FDE2-4C53-9E3A-F77752393D34",
            ProjectUId: "BYC3268-FDE2-4C53-9E3A-F77752393D34"
        }]
        await shgProjectMap(shgpProjectMap, cliendShgArr);
        expect(shgpProjectMap.get("BCC3268-FDE2-4C53-9E3A-F77752393D34").includes('BYC3268-FDE2-4C53-9E3A-F77752393D34')).toEqual(true)
    });

    it("Success Scenario - shgProjectMap contains Level04UId ", async () => {
        const shgpProjectMap = new Map();
        shgpProjectMap.set('BCC3268-FDE2-4C53-9E3A-F77752393D34', []);

        const cliendShgArr = [{
            Level04UId: "BCC3268-FDE2-4C53-9E3A-F77752393D34",
            ProjectUId: "BYC3268-FDE2-4C53-9E3A-F77752393D34"
        }]
        await shgProjectMap(shgpProjectMap, cliendShgArr);
        expect(shgpProjectMap.get("BCC3268-FDE2-4C53-9E3A-F77752393D34").includes('BYC3268-FDE2-4C53-9E3A-F77752393D34')).toEqual(true)
    });

    it("Success Scenario - clientLevelMap does not contains client_id ", async () => {
        const oneRecord = { '908838-FDE2-4C53-9E3A-F77752393D34': 'ADC3268-FDE2-4C53-9E3A-F77752393D34' }
        const client_id = "908838-FDE2-4C53-9E3A-F77752393D34"
        const clientShgMap = new Map();
        clientShgMap.set('ADC3268-FDE2-4C53-9E3A-F77752393D34', []);
        await clientLevelMap(oneRecord, clientShgMap, client_id);
        expect(clientShgMap.get("ADC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(1);
    });


    it("Success Scenario - clientLevelMap contains client_id ", async () => {
        const oneRecord = { '908838-FDE2-4C53-9E3A-F77752393D34': 'ADC3268-FDE2-4C53-9E3A-F77752393D34' }
        const client_id = "908838-FDE2-4C53-9E3A-F77752393D34"
        const clientShgMap = new Map();
        clientShgMap.set('VDC3268-FDE2-4C53-9E3A-F77752393D34', []);
        await clientLevelMap(oneRecord, clientShgMap, client_id);
        expect(clientShgMap.get("VDC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(0);
        expect(clientShgMap.get("ADC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(1);
    });


    it("Success Scenario - programLevelMap does not contains program_id ", async () => {
        const oneRecord = { '908838-FDE2-4C53-9E3A-F77752393D34': 'ADC3268-FDE2-4C53-9E3A-F77752393D34' }
        const program_id = "908838-FDE2-4C53-9E3A-F77752393D34"
        const programCommsMap = new Map();
        programCommsMap.set('ADC3268-FDE2-4C53-9E3A-F77752393D34', []);
        await programLevelMap(oneRecord, programCommsMap, program_id);
        expect(programCommsMap.get("ADC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(1);
    });


    it("Success Scenario - programLevelMap contains program_id ", async () => {
        const oneRecord = { '908838-FDE2-4C53-9E3A-F77752393D34': 'ADC3268-FDE2-4C53-9E3A-F77752393D34' }
        const program_id = "908838-FDE2-4C53-9E3A-F77752393D34"
        const programCommsMap = new Map();
        programCommsMap.set('VDC3268-FDE2-4C53-9E3A-F77752393D34', []);
        await programLevelMap(oneRecord, programCommsMap, program_id);
        expect(programCommsMap.get("VDC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(0);
        expect(programCommsMap.get("ADC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(1);
    });

    it("Success Scenario - projectLevelMap does not contains project_id ", async () => {
        const oneRecord = { '908838-FDE2-4C53-9E3A-F77752393D34': 'ADC3268-FDE2-4C53-9E3A-F77752393D34' }
        const project_id = "908838-FDE2-4C53-9E3A-F77752393D34"
        const projectCommsMap = new Map();
        projectCommsMap.set('ADC3268-FDE2-4C53-9E3A-F77752393D34', []);
        await projectLevelMap(oneRecord, projectCommsMap, project_id);
        expect(projectCommsMap.get("ADC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(1);
    });


    it("Success Scenario - projectLevelMap contains project_id ", async () => {
        const oneRecord = { '908838-FDE2-4C53-9E3A-F77752393D34': 'ADC3268-FDE2-4C53-9E3A-F77752393D34' }
        const project_id = "908838-FDE2-4C53-9E3A-F77752393D34"
        const projectCommsMap = new Map();
        projectCommsMap.set('VDC3268-FDE2-4C53-9E3A-F77752393D34', []);
        await projectLevelMap(oneRecord, projectCommsMap, project_id);
        expect(projectCommsMap.get("VDC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(0);
        expect(projectCommsMap.get("ADC3268-FDE2-4C53-9E3A-F77752393D34")).toHaveLength(1);
    });

    it("Success Scenario - calculateRiskProfileAndPrepareResponse PROGRAM level", async () => {
        const level = 'PROGRAM'
        const programId = 'PRM3268-FDE2-4C53-9E3A-F77752393D34'
        const projectId = 'PRO3268-FDE2-4C53-9E3A-F77752393D34'
        const programClientMap = new Map();
        const projectProgramMap = new Map();
        const percentageoftotalciObj = {PercentageOfCI: 3}
        const avganticipatedperceptionObj = null
        const unmitigatedCiObj = null
        const BussinessImpactRiskObj = null
        const riskProfileResponse = {programLevel:[]}
        await calculateRiskProfileAndPrepareResponse(level, programId, projectId, programClientMap, projectProgramMap,
            percentageoftotalciObj, BussinessImpactRiskObj, unmitigatedCiObj, avganticipatedperceptionObj, riskProfileResponse);
        expect(riskProfileResponse.programLevel).toHaveLength(1);
    });
    it("Success Scenario - calculateRiskProfileAndPrepareResponse PROJECT level", async () => {
        const level = 'PROJECT'
        const programId = 'PRM3268-FDE2-4C53-9E3A-F77752393D34'
        const projectId = 'PRO3268-FDE2-4C53-9E3A-F77752393D34'
        const programClientMap = new Map();
        const projectProgramMap = new Map();
        const percentageoftotalciObj = {PercentageOfCI: 1}
        const avganticipatedperceptionObj = null
        const unmitigatedCiObj = null
        const BussinessImpactRiskObj = null
        const riskProfileResponse = {projectLevel:[]}
        await calculateRiskProfileAndPrepareResponse(level, programId, projectId, programClientMap, projectProgramMap,
            percentageoftotalciObj, BussinessImpactRiskObj, unmitigatedCiObj, avganticipatedperceptionObj, riskProfileResponse);
        expect(riskProfileResponse.projectLevel).toHaveLength(1);
    });
    it("Success Scenario - calculateRiskProfileAndPrepareResponse PROJECT level - risk >100", async () => {
        const level = 'PROJECT'
        const programId = 'PRM3268-FDE2-4C53-9E3A-F77752393D34'
        const projectId = 'PRO3268-FDE2-4C53-9E3A-F77752393D34'
        const programClientMap = new Map();
        const projectProgramMap = new Map();
        const percentageoftotalciObj = {PercentageOfCI: 3.5}
        const avganticipatedperceptionObj = null
        const unmitigatedCiObj = null
        const BussinessImpactRiskObj = null
        const riskProfileResponse = {projectLevel:[]}
        await calculateRiskProfileAndPrepareResponse(level, programId, projectId, programClientMap, projectProgramMap,
            percentageoftotalciObj, BussinessImpactRiskObj, unmitigatedCiObj, avganticipatedperceptionObj, riskProfileResponse);
        expect(riskProfileResponse.projectLevel).toHaveLength(1);
    });
    it("Success Scenario - calculateRiskProfileAndPrepareResponse PROJECT level - BussinessImpact", async () => {
        const level = 'PROJECT'
        const programId = 'PRM3268-FDE2-4C53-9E3A-F77752393D34'
        const projectId = 'PRO3268-FDE2-4C53-9E3A-F77752393D34'
        const programClientMap = new Map();
        const projectProgramMap = new Map();
        const percentageoftotalciObj = {}
        const avganticipatedperceptionObj = {bussinessimpactriskavg: 3}
        const unmitigatedCiObj = {}
        const BussinessImpactRiskObj = {OveralPerceptionOfCI: 1}
        const riskProfileResponse = {projectLevel:[]}
        await calculateRiskProfileAndPrepareResponse(level, programId, projectId, programClientMap, projectProgramMap,
            percentageoftotalciObj, BussinessImpactRiskObj, unmitigatedCiObj, avganticipatedperceptionObj, riskProfileResponse);
        expect(riskProfileResponse.projectLevel).toHaveLength(1);
    });
});