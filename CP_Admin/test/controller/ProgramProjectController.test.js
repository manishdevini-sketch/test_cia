jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const { callStoredProcedure } = require('@cp/common')
const {
  findAll,
  findAllWithProgramIds,
  deleteProgramProject
} = require("../../controller/ProgramProjectController");
const ChangeImpact = require("../../model/ChangeImpact");
const Communication = require("../../model/Communications");
const { ProgramDB } = require("../../model/db_associations/Program.model");
const ProjectStakeholderGroupMapDB = require("../../model/db_associations/ProjectStakeholderGroupMap.model");
jest.spyOn(ChangeImpact, "findAll");
jest.spyOn(Communication, "findAll");
jest.spyOn(ProgramDB, "findAll");
jest.spyOn(ProjectStakeholderGroupMapDB, "findAll");

jest.mock('@cp/common', () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    callStoredProcedure: jest.fn(),
  };
})

jest.mock('../../utils/invaldiate-ci-shg-comms-proj-prog-access-cache', () => {
  const originalModule = jest.requireActual("../../utils/invaldiate-ci-shg-comms-proj-prog-access-cache");
  return {
    ...originalModule,
    invalidateUserProjProgAccessCache: jest.fn(),
  };
})

ChangeImpact.findAll.mockReturnValue([
  { ProjectID: 1, count: 8 },
  { ProjectID: 2, count: 0 },
]);
Communication.findAll.mockReturnValue([
  { ProjectID: 1, count: 10 },
  { ProjectID: 2, count: 4 },
]);
ProjectStakeholderGroupMapDB.findAll.mockReturnValue([
  { ProjectID: 1, count: 7 },
  { ProjectID: 2, count: 16 },
]);
ProgramDB.findAll.mockReturnValue([
  {
    dataValues: {
      ProgramId: 1,
      ProgramName: "program1",
      Projects: [
        {
          dataValues: {
            ProjectID: 1,
            ProjectName: "project1",
          },
        },
      ],
    },
  },
  {
    dataValues: {
      ProgramId: 2,
      ProgramName: "program2",
      Projects: [
        {
          dataValues: {
            ProjectID: 2,
            ProjectName: "project2",
          },
        },
      ],
    },
  },
]);

describe("ProgramProjectController", () => {
  describe("Program Project Controller GET All List", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should return all the list of program project list for specific client - findAll", async () => {
      const mockResult = [
        {
          dataValues: {
            ProgramId: 1,
            ProgramName: "program1",
            Projects: [
              {
                dataValues: {
                  ProjectID: 1,
                  ProjectName: 'project1',
                  nooFChangeImpact: 8,
                  noOfStakeholderGroup: 7,
                  noOfCommunications: 10
                },
              },
            ],
          },
        },
        {
          dataValues: {
            ProgramId: 2,
            ProgramName: "program2",
            Projects: [
              {
                dataValues: {
                  ProjectID: 2,
                  ProjectName: 'project2',
                  nooFChangeImpact: 8,
                  noOfStakeholderGroup: 7,
                  noOfCommunications: 10
                },
              },
            ],
          },
        },
      ];
      const res = await findAll(1);
      expect(res).toEqual(mockResult);
    });
    it("should return all the list of program project list with the pass ids - findAllWithProgramIds", async () => {
      const mockResult = [
        {
          dataValues: {
            ProgramId: 1,
            ProgramName: "program1",
            Projects: [
              {
                dataValues: {
                  ProjectID: 1,
                  ProjectName: "project1",
                  noOfChangeImpacts: 8,
                  noOfStakeholderGroup: 7,
                  noOfCommunications: 10,
                  nooFChangeImpact: 8,
                },
              },
            ],
          },
        },
        {
          dataValues: {
            ProgramId: 2,
            ProgramName: "program2",
            Projects: [
              {
                dataValues: {
                  ProjectID: 2,
                  ProjectName: "project2",
                  noOfChangeImpacts: 8,
                  noOfStakeholderGroup: 7,
                  noOfCommunications: 10,
                  nooFChangeImpact: 8,
                },
              },
            ],
          },
        },
      ];
      const res = await findAllWithProgramIds("1,2");
      expect(res).toEqual(mockResult);
    });
    it("Catch Block Error Handling for getProgramPrjDetails", async () => {
      const mockError = new Error("Internal error occurred");
      ProgramDB.findAll.mockRejectedValue(mockError);
      await expect(findAll()).rejects.toThrow(Error);
    });
    it("Catch Block Error Handling for getCICount", async () => {
      const mockError = new Error("Internal error occurred");
      ChangeImpact.findAll.mockRejectedValue(mockError);
      await expect(findAll()).rejects.toThrow(Error);
    });
    it("Catch Block Error Handling for getCommCount", async () => {
      const mockError = new Error("Internal error occurred");
      Communication.findAll.mockRejectedValue(mockError);
      await expect(findAll()).rejects.toThrow(Error);
    });
    it("Catch Block Error Handling for getSHGCount", async () => {
      const mockError = new Error("Internal error occurred");
      ProjectStakeholderGroupMapDB.findAll.mockRejectedValue(mockError);
      await expect(findAll()).rejects.toThrow(Error);
    });
  });

  describe("http-program-project-delete", () => {
    const id = "0FDB888C-1B45-407C-854A-2EA8F271DEB5";
    let context;


    beforeEach(() => {
      context = {
        log: { error: jest.fn() },
        userInfoUId: 'a8db9114-9554-45c9-8ae1-14ba1dea1ea9'
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });
    
    it("should catch and log database error", async () => {
      callStoredProcedure.mockRejectedValue(new Error());
      await expect(
        deleteProgramProject(id, 'PROJECT', context)
      ).rejects.toThrow(Error);
      expect(context.log.error).toHaveBeenCalled();

    });

    it("should catch 500 stored procedure error", async () => {
      callStoredProcedure.mockRejectedValue(new Error([[{ Error: [{status : 500}] }]]));
      await expect(
        deleteProgramProject(id, 'PROJECT', context)
      ).rejects.toThrow(Error);
    });
  });
});