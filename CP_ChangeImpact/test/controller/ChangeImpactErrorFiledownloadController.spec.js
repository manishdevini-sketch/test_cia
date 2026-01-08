const { templateExport, insertBulkDownloadHistory, masterDataWriting } = require('../../controller/ChangeImpactErrorFiledownloadController');
const sequelize = require('../../config/database');
const { callStoredProcedure } = require('@cp/common');
const { getClientLabels } = require('../../utils/utlis');
const { getReferenceData } = require('../../controller/MasterDataController');
const { getBlockBlobClient } = require('../../utils/blob-client');
const constant = require('../../config/constant');
const xlsxPopulate = require('xlsx-populate');
const sql = require("mssql");

const mssqlDB = require("../../config/mssqldatabase");
jest.mock('../../config/mssqldatabase', () => ({
    getRequest: jest.fn().mockReturnValue({
        request: jest.fn().mockReturnThis(),
        input: jest.fn().mockReturnThis(),
        query: jest.fn().mockResolvedValueOnce({
            recordset: [{ success: true }]
        }),
        execute: jest.fn().mockResolvedValueOnce({
            recordset: [{ success: true }]
        })
    }),
    executeQuery: jest.fn().mockReturnValue({
        request: jest.fn().mockReturnThis(),
        input: jest.fn().mockReturnThis(),
        parameters: jest.fn().mockReturnThis(),
        query: jest.fn().mockResolvedValueOnce({
            recordset: [{ success: true }]
        })
    })
}));

jest.mock("../../controller/MasterDataController", () => ({
    getReferenceData: jest.fn(),
}));
jest.mock('../../utils/utlis', () => ({
    getClientLabels: jest.fn(),
}));

jest.mock('@cp/common', () => ({
    callStoredProcedureMsSQL: jest.fn()
}));

jest.mock("../../config/database", () => {
    const originalModule = jest.requireActual("../../config/mockSequelize");
    return {
        ...originalModule,
        query: jest.fn(),
        QueryTypes: {
            RAW: "raw",
        },
        define: jest.fn(),
    };
});

jest.mock("xlsx-populate")
jest.mock("../../utils/blob-client", () => ({
    getBlockBlobClient: jest.fn(),
    streamToBuffer: jest
        .fn()
        .mockResolvedValue(
            "<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>"
        ),
}));

describe('ChangeImpactErrorFiledownloadController', () => {
    describe('templateExport', () => {
        it('should export template with data', async () => {
            const mockCtx = {};
            const mockParams = {
                clientId: 1,
                id: 1,
                userInfoUid: 'user123',
                projectName: 'TestProject',
                programName:  'TestProgram',
                fileProcessingDetailUId: 'file123'
            };

            const mockMasterData = { projectLevel04: [], workStream: [], projects: [], locations1: [], level1: [], level2: [], level3: [], locations2: [], persona: [], bph1: [], bph2: [], level4Location1: [] };
            const mockData = [[{ StartDate: '2023-01-01', EndDate: '2023-12-31' }]];
            const mockLabels = { Level01: 'Level 1', Level02: 'Level 2', Level03: 'Level 3', Level04: 'Level 4', Location1: 'Location 1', Location2: 'Location 2', Location3: 'Location 3', ProcessLevel1: 'Process Level 1', ProcessLevel2: 'Process Level 2', ProcessLevel3: 'Process Level 3', STAKEHOLDER_GROUP_FIELD: 'Stakeholder Group' };
            const mockBlobData = Buffer.from('mock blob data');
            const mockBlobWithMasterData = Buffer.from('mock blob with master data');
            const mockWorkbookTemplate = {
                sheet: jest.fn().mockReturnThis(),
                cell: jest.fn().mockReturnThis(),
                value: jest.fn().mockReturnThis(),
                range: jest.fn().mockReturnThis(),
                outputAsync: jest.fn().mockResolvedValue(Buffer.from('mock file buffer'))
            };

            getReferenceData.mockResolvedValue(mockMasterData);
            mssqlDB.executeQuery.mockResolvedValue(mockData);
            getClientLabels.mockResolvedValue(mockLabels);
            getBlockBlobClient.mockReturnValue({
                getContainerClient: jest.fn().mockReturnValue({
                    getBlockBlobClient: jest.fn().mockReturnValue({
                        downloadToBuffer: jest.fn().mockResolvedValue(mockBlobData)
                    })
                })
            });
            xlsxPopulate.fromDataAsync.mockResolvedValue(mockWorkbookTemplate);
            xlsxPopulate.fromDataAsync.mockResolvedValueOnce(mockWorkbookTemplate).mockResolvedValueOnce(mockWorkbookTemplate);

            const result = await templateExport(mockParams, mockCtx);

            expect(result.fileBuffer).toBeInstanceOf(Buffer);
            expect(getReferenceData).toHaveBeenCalledWith(mockParams.id, mockParams.clientId, constant.level.PROJECT, mockCtx);
            expect(mssqlDB.executeQuery).toHaveBeenCalledWith(
                expect.any(String),
                expect.arrayContaining([
                    expect.objectContaining({
                        name: 'fileProcessingDetailUId',
                        type: expect.any(Function),
                        value: mockParams.fileProcessingDetailUId
                    })
                ])
            );
            expect(getClientLabels).toHaveBeenCalledWith(mockParams.clientId);
            expect(getBlockBlobClient).toHaveBeenCalled();
            expect(mockWorkbookTemplate.sheet).toHaveBeenCalledWith('Template_Change Impacts');
            expect(mockWorkbookTemplate.sheet).toHaveBeenCalledWith('Template_Examples CI');
            expect(mockWorkbookTemplate.outputAsync).toHaveBeenCalled();
        });
    });

    describe('insertBulkDownloadHistory', () => {
        it('should call stored procedure to insert bulk download history', async () => {
            const mockCtx = {};
            const mockId = 1;
            const mockUserInfoUid = 'user123';

            await insertBulkDownloadHistory(mockCtx, mockId, mockUserInfoUid);

            expect(mssqlDB.getRequest).toHaveBeenCalled();
            const request = mssqlDB.getRequest.mock.results[0].value;
            expect(request.input).toHaveBeenCalledWith('Id', sql.UniqueIdentifier, mockId);
            expect(request.input).toHaveBeenCalledWith('Level', sql.NVarChar, 'PROJECT');
            expect(request.input).toHaveBeenCalledWith('UserInfoUId', sql.UniqueIdentifier, mockUserInfoUid);
            expect(request.input).toHaveBeenCalledWith('type', sql.NVarChar, 'changeimpact');
            expect(request.input).toHaveBeenCalledWith('ProjectId', sql.UniqueIdentifier, null);
            expect(request.execute).toHaveBeenCalledWith('usp_insertbulkhistorydata');
        });
    });

    describe('masterDataWriting', () => {
        it('should write master data to the template', async () => {
            const mockBlobData = Buffer.from('mock blob data');
            const mockMasterData = { projectLevel04: [], workStream: [], projects: [], locations1: [], level1: [], level2: [], level3: [], locations2: [], persona: [], bph1: [], bph2: [], level4Location1: [] };
            const mockProjectName = 'TestProject';
            const mockWorkbookTemplate = {
                sheet: jest.fn().mockReturnThis(),
                cell: jest.fn().mockReturnThis(),
                value: jest.fn().mockReturnThis(),
                range: jest.fn().mockReturnThis(),
                outputAsync: jest.fn().mockResolvedValue(Buffer.from('mock file buffer'))
            };

            xlsxPopulate.fromDataAsync.mockResolvedValue(mockWorkbookTemplate);

            const result = await masterDataWriting(mockBlobData, mockMasterData, mockProjectName);

            expect(result).toBeInstanceOf(Buffer);
            expect(xlsxPopulate.fromDataAsync).toHaveBeenCalledWith(mockBlobData);
            expect(mockWorkbookTemplate.sheet).toHaveBeenCalledWith('masterData');
            expect(mockWorkbookTemplate.outputAsync).toHaveBeenCalled();
        });
    });
});