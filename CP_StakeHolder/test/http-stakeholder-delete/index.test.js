const handler = require('../../http-stakeholder-delete');
const { deleteStakeholderValidation, deleteStakeholder, deleteStakeholderReassign} = require('../../services/stakeholder.service');
const { CustomError, InternalError } = require('@cp/common/src/errors');
const { invalidateSHTableCache } = require('../../utils/invalidate-sh-table-cache');
const { invalidateCITableCache } = require('../../utils/invalidate-ci-table-cache');

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../services/stakeholder.service", () => ({
    deleteStakeholderValidation: jest.fn(),
    deleteStakeholder: jest.fn(),
    deleteStakeholderReassign: jest.fn(),
}));



jest.mock("../../utils/invalidate-sh-table-cache", () => ({
    invalidateSHTableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock("../../utils/invalidate-ci-table-cache", () => ({
    invalidateCITableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock("../../config/mockSequelize", () => {
    const originalModule = jest.requireActual("../../config/mockSequelize");
    return {
        ...originalModule,
        query: jest.fn(),
        QueryTypes: {
            RAW: "raw",
            SELECT: "select"
        },
        define: jest.fn(),
    };
});

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '47a3ca57-5e5f-485b-a8a7-2ba76fec0230'
  }),
}));

jest.mock("@cp/common", () => ({
    ...jest.requireActual("@cp/common"),
    _esModule: true,
    routeGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn((ctx) => {
        ctx.roles = ['EnterpriseAdminEditor', 'EnterpriseAdmin', 'ProgramEditor', 'ProjectEditor']
        ctx.userInfoUId = '976795cd-9191-40f9-9006-0de256ab528c',
        ctx.clientUId = '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'
        return ctx
    }),
    writeGuard: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
    middleware: jest
      .fn()
      .mockImplementation((middlewares, handler) => async (context, req) => {
        for (const middleware of middlewares) {
          await middleware(context, req);
        }
        await handler(context, req);
      }),
  }));

jest.mock("@senacor/azure-function-middleware", () => ({
    ...jest.requireActual("@senacor/azure-function-middleware"),
    _esModule: true,
    requestValidation: jest
        .fn()
        .mockImplementation((schema, options) => async (context, req) => {
            const { error } = schema.validate({
                type: req.query.type,
                projectId: req.body.projectId,
                stakeholderId: req.body.stakeholderId,
                newStakeholderId: req.body.newStakeholderId
            });

            if (error) {
                options.transformErrorMessage(error.details[0].type === "string.base" ? error.details[0].message : [error]);
            }
            if (options && options.extractValidationContentFromRequest) {
                options.extractValidationContentFromRequest(context, req);
            }
        }),
}));

describe('http-stakeholder-delete validation', () => {
    let req;
    let context;

    beforeEach(() => {
        req = {
            params: { clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE' },
            query: { type: 'validation' },
            body: { 
                projectId: 'faa8de20-c4cc-4835-93f1-8e034622dfef', 
                stakeholderId: '8f4131a3-0211-4b3c-b746-8722b0cc6c54' 
            } 
        };
        context = { 
            log: jest.fn(), 
            done: jest.fn(),
            res: { status: {}, body: {} },
            req: { params: {}, query: {} },
            clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
            roles: ['EnterpriseAdminEditor', 'EnterpriseAdmin', 'ProgramEditor', 'ProjectEditor']};
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    const safeParseJSON = (jsonString) => {
        try {
            return JSON.parse(jsonString);
        } catch (e) {
            return null; // Or jsonString if you want to return the original on failure
        }
    };

    it("success scenario - hasUniqueAssociation false", async () => {
        const response  = [ { hasUniqueAssociation: 'false' } ];

        deleteStakeholderValidation.mockResolvedValue(response);

        await handler(context, req);
        expect(context.res).toHaveProperty("body");
        expect(context.res.body).toHaveProperty("success", true);
    });

    it("error scenario - delete stakeholder validation", async () => {

        const error = { message: 'Internal Error Occurred', body: 'Internal Error Occurred' };
        deleteStakeholderValidation.mockRejectedValue(error);
        await expect(handler(context, req)).rejects.toThrow(InternalError);
    });

    it("success scenario", async () => {
        const response = [
            { hasUniqueAssociation: 'true' },
            { impactedChangeImpacts: null },
            { impactedCommunications: null },
            {
                stakeholders: '[{"id":"7ED0A4F7-E18E-4F59-B0F5-714877793335","name":"Customer Care"},{"id":"98016CBA-BFE7-4224-9E48-867D02350B51","name":"Sales Representative"},{"id":"59E108C1-992B-4639-9DB9-8ED19C369904","name":"3rd test today 6202024"},{"id":"38C5096E-CB02-4B99-A284-B9C4C817A223","name":"testlevel067"}]'
            }
        ];

        deleteStakeholderValidation.mockResolvedValue(response);

        await handler(context, req);

        expect(context.res).toHaveProperty("body");
        expect(context.res.body).toHaveProperty("success", true);

        expect(invalidateSHTableCache).toHaveBeenCalledWith(context.clientUId, req.body.projectId);
        expect(invalidateCITableCache).toHaveBeenCalledWith(context, req.body.projectId);
    });

    it("Not valid projectId error scenario", async () => {
        req.body.projectId = 5
        await expect(handler(context, req)).rejects.toThrow(CustomError);
    });

    it("Not valid stakeholderId error scenario", async () => {
        req.body.stakeholderId = 'abc'

        await expect(handler(context, req)).rejects.toThrow(CustomError);
    });

    it('should handle missing projectId error', async () => {
        delete req.body.projectId; 

        await expect(handler(context, req)).rejects.toThrow(CustomError);
    });

    it('should throw CustomError for known error statuses', async () => {
        const error = { status: 404, message: 'Not Found', body: 'Stakeholder not found' };
        deleteStakeholderValidation.mockRejectedValue(error);
        await expect(handler(context, req)).rejects.toThrow(CustomError);
      });

});

describe('http-stakeholder-delete delete', () => {
    let req;
    let context;

    beforeEach(() => {
        req = {
            params: { clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE' },
            query: { type: 'delete' },
            body: { 
                projectId: '5ee07f9f-edb2-4f0d-8603-035250871aad', 
                stakeholderId: '7a955759-73ed-4d96-b4a7-870d7544555d'
            } 
        };
        context = { 
            log: jest.fn(), 
            done: jest.fn(),
            res: { status: {}, body: {} },
            req: { params: {}, query: {} },
            clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
            roles: ['EnterpriseAdminEditor', 'EnterpriseAdmin', 'ProgramEditor', 'ProjectEditor']};
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario", async () => {
        const response = [
            {
            Output_JSON:
                '[{"id": "62F36878-E844-4831-A044-022FEFOBBB90","name": "M/MU Leads - S&C - Sustainability?Services"}]',
            },
          ];
        deleteStakeholder.mockResolvedValue(response);

        await handler(context, req);

        expect(context.res).toHaveProperty("body");
        expect(context.res.body).toHaveProperty("success", true);
        expect(invalidateSHTableCache).toHaveBeenCalledWith(context.clientUId, req.body.projectId);
        expect(invalidateCITableCache).toHaveBeenCalledWith(context, req.body.projectId);
    });

    it("Not valid projectId error scenario", async () => {
        req.body.projectId = 5
        await expect(handler(context, req)).rejects.toThrow(CustomError);
    });

    it("Not valid stakeholderId error scenario", async () => {
        req.body.projectId = '5ee07f9f-edb2-4f0d-8603-035250871aad'
        req.body.stakeholderId = '7a955759-73ed-4d96-b4a7-870d7544555d'
        req.body.newStakeholderId = 'abc'
        await expect(handler(context, req)).rejects.toThrow(CustomError);
    });

    it('should throw CustomError for known error statuses', async () => {
        const error = { status: 404, message: 'Not Found', body: 'Stakeholder not found' };
        deleteStakeholder.mockRejectedValue(error);
        await expect(handler(context, req)).rejects.toThrow(CustomError);
      });

    it("error scenario - delete stakeholder", async () => {

        const error = { message: 'Internal Error Occurred', body: 'Internal Error Occurred' };
        deleteStakeholder.mockRejectedValue(error);
        await expect(handler(context, req)).rejects.toThrow(InternalError);
    });
   
});

describe('http-stakeholder-delete reassign', () => {
    let req;
    let context;

    beforeEach(() => {
        req = {
            params: { clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE' },
            query: { type: 'reassign' },
            body: { 
                projectId: '5aedd679-18f2-4bc3-b400-c9b9b920fd37', 
                stakeholderId: 'd4ca6c8d-6f48-4493-8313-01b31e9a3979',
                newStakeholderId: '0b75f796-e3dd-4a07-a4d9-41cb1104227d'
            }
        };
        context = { 
            log: jest.fn(), 
            done: jest.fn(),
            res: { status: {}, body: {} },
            req: { params: {}, query: {} },
            clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
            roles: ['EnterpriseAdminEditor', 'EnterpriseAdmin', 'ProgramEditor', 'ProjectEditor']};
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario", async () => {
       const response = [
            {
            Output_JSON:
                '[{"id":"5AEDD679-18F2-4BC3-B400-C9B9B920FD37","name":"CIO"}]',
            }
          ];
        deleteStakeholderReassign.mockResolvedValue(response);

        await handler(context, req);

        expect(context.res).toHaveProperty("body");
        expect(context.res.body).toHaveProperty("success", true);
        expect(invalidateSHTableCache).toHaveBeenCalledWith(context.clientUId, req.body.projectId);
        expect(invalidateCITableCache).toHaveBeenCalledWith(context, req.body.projectId);
    });

    it("Not valid projectId error scenario", async () => {
        req.body.projectId = 5
        await expect(handler(context, req)).rejects.toThrow(CustomError);
    });

    it("Not passing required field error scenario", async () => {
        delete req.body.newStakeholderId

        await expect(handler(context, req)).rejects.toThrow(CustomError);
    });
    
    it('should throw CustomError for known error statuses', async () => {
        const error = { status: 404, message: 'Not Found', body: 'Stakeholder not found' };
        deleteStakeholderReassign.mockRejectedValue(error);
        await expect(handler(context, req)).rejects.toThrow(CustomError);
      });

      it("error scenario - delete stakeholder reassign", async () => {

        const error = { message: 'Internal Error Occurred', body: 'Internal Error Occurred' };
        deleteStakeholderReassign.mockRejectedValue(error);
        await expect(handler(context, req)).rejects.toThrow(InternalError);
    });

});


