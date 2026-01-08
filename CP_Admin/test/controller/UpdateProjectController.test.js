const {
    CustomError,
  } = require('@cp/common')

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const { name } = require("tedious/lib/data-types/datetime");
const sequelize = require("../../config/mockSequelize");
jest.mock("../../config/mockSequelize", () => {
    const originalModule = jest.requireActual("../../config/mockSequelize");
    return {
        ...originalModule,
        query: jest.fn(),
        QueryTypes: {
            RAW: "raw",
        },
    };
});

const { updateProject } = require("../../controller/UpdateProjectController");

describe("updateProject", () => {
    let reqBody
    let context
    beforeEach(() => {
        context = {
            log: jest.fn(), log: { error: jest.fn() }, done: jest.fn(), res: { status: {}, body: {} },
            bindingData: {}, req: { params: {}, query: {}, headers: {} }
        };
        reqBody = {
            status: "Draft",
            title: "Sample_Project12332119",
            description: "string",
            leads: "name 1; name 2",
            workstreams: [
                {
                    name: "Operations1",
                    identityLead: "ABC"
                }
            ],
            phases: [
                {
                    name: "phase1",
                    startDate: "2022-11-10T12:30:00.000Z",
                    endDate: "2023-11-10T12:30:00.000Z",
                    milestones: [
                        {
                            name: "one",
                            milestoneDate: "2023-11-10T12:30:00.000Z"
                        }
                    ]
                }
            ]
        }
    })
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario with Project", async () => {
        const mockResult = [
            [{
                Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":1}]'
            }]
        ];

        sequelize.query.mockResolvedValue(mockResult);
        const result = await updateProject(reqBody,context,"96869-vfnrv-t9vgu89-4564",  "96869-vfnrv-t9vgu89");
        const res = JSON.parse(result[0][0].Output_JSON)
        expect(res[0].ProjectId).toEqual('wewe-vfnrv-t9vg344');
    });

    it("Error scenario - Custom Error", async () => {
        const mockResult = [
            [{
                Output_JSON: '[{"OutputMessage":"Data Exists already","OutputCode":500}]'
            }]
        ];
        sequelize.query.mockResolvedValue(mockResult);
        expect(updateProject(reqBody,context,"96869-vfnrv-t9vgu89-4564",  "96869-vfnrv-t9vgu89"))
    });

    it("Error scenario - Custom Error FOR duplicate title", async () => {
        const mockResult = [
            [{
                Error: '[{"message":"Duplicate phase","status":409}]'
            }]
        ];
        sequelize.query.mockResolvedValue(mockResult);
        await expect(updateProject(reqBody,context,"96869-vfnrv-t9vgu89-4564",  "96869-vfnrv-t9vgu89")).rejects.toThrow(Error);
    });

    it("Error scenario -  Error FOR 500 ", async () => {
        const mockResult = [
            [{
                Error: '[{"message":"id conflict","status":500}]'
            }]
        ];
        sequelize.query.mockResolvedValue(mockResult);
        await expect(updateProject(reqBody,context,"96869-vfnrv-t9vgu89-4564",  "96869-vfnrv-t9vgu89")).rejects.toThrow(Error);
    });

    it("Error scenario - Custom Error FOR invalid phase id", async () => {
        const mockResult = [
            [{
                Error: '[{"message":"invalid phase id","status":422}]'
            }]
        ];
        sequelize.query.mockResolvedValue(mockResult);
        await expect(updateProject(reqBody,context,"96869-vfnrv-t9vgu89-4564",  "96869-vfnrv-t9vgu89")).rejects.toThrow(Error);
    });
    
    it("Error scenario with Project", async () => {
        const mockResult = ["ERROR"];
        sequelize.query.mockResolvedValue(mockResult);
        await expect(updateProject(reqBody,context,"96869-vfnrv-t9vgu89-4564",  "96869-vfnrv-t9vgu89")).rejects.toThrow(Error);
    });
});
