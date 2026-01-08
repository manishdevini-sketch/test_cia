const { getProgramsProjects } = require('../../controller/GetProgramsProjectsController');
const { callStoredProcedure } = require('@cp/common');
const sequelize = require('../../config/database');

jest.mock('@cp/common', () => ({
  callStoredProcedure: jest.fn(),
}));

jest.mock('../../config/database', () => require('../../config/mockSequelize'));

describe('getProgramsProjects', () => {
  let clientId;
  let ctx;

  beforeEach(() => {
    clientId = 'f4fd66b3-7590-4d28-bfac-d0b505292a4d';
    ctx = {};
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return the parsed results', async () => {
    const mockResults = [
      [
        {
          id: "1",
          title: "Program 1",
          description: "Description 1",
          modifiedOn: "2025-03-01",
          createdOn: "2025-02-01",
          status: "Active",
          riskLevel: "Low",
          percentCompleted: 50,
          ciCount: 2,
          commsCount: 3,
          sgCount: 1,
          totalProject: 5,
          projects: JSON.stringify([{ projectId: 1, projectName: "Project 1" }]),
        },
      ],
    ];
    callStoredProcedure.mockResolvedValue(mockResults);

    const result = await getProgramsProjects(clientId, ctx);

    expect(result).toEqual([
      {
        id: "1",
        title: "Program 1",
        description: "Description 1",
        modifiedOn: "2025-03-01",
        createdOn: "2025-02-01",
        status: "Active",
        riskLevel: "Low",
        percentCompleted: 50,
        ciCount: 2,
        commsCount: 3,
        sgCount: 1,
        totalProject: 5,
        projects: [{ projectId: 1, projectName: "Project 1" }],
      },
    ]);
  });

  it('should throw an error if calling the stored procedure fails', async () => {
    const mockError = new Error('Failed to call stored procedure');
    callStoredProcedure.mockRejectedValue(mockError);

    await expect(getProgramsProjects(clientId, ctx)).rejects.toThrow(mockError);
  });
});