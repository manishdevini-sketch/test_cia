const ClientLabelMapping = require('../../model/ClientLabelMapping')

jest.mock("../../config/database", () => require("../../config/mockSequelize"));

const sequelize = require("../../config/mockSequelize")

jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    literal: jest.fn(),
    fn: jest.fn(),
    define: jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});

const { getClientLabelDetails, updateOrInsertClientLabelData } = require("../../controller/AdminController");

jest.mock("../../model/ClientLabelMapping", () => ({
  ClientLabelMapping: jest.fn(),
}));

jest.mock("../../model/ProgramOverviewDetails", () => ({
  ProgramOverviewDetails: jest.fn(),
}));

const ProjectPhaseMap = require("../../model/ProjectPhase")
jest.mock("../../model/ProjectPhase", () => ({
  findAll: jest.fn()
}))

ProjectPhaseMap.findAll.mockResolvedValue([
  { Field: "ProcessLevel1", LabelName: "Process (Level 1)" },
  { Field: "ProcessLevel2", LabelName: "Process (Level 2)" },
  { Field: "ProcessLevel3", LabelName: "Process (Level 3)" }
])

const ProgramPhase = require("../../model/ProgramPhase")
jest.mock("../../model/ProgramPhase", () => ({
  findAll: jest.fn()
}))


ProgramPhase.findAll.mockResolvedValue([
  { Field: "ProcessLevel1", LabelName: "Process (Level 1)" },
  { Field: "ProcessLevel2", LabelName: "Process (Level 2)" },
  { Field: "ProcessLevel3", LabelName: "Process (Level 3)" }
])

const Project = require("../../model/Project")
jest.mock("../../model/Project", () => ({
  findAll: jest.fn()
}))

Project.findAll.mockResolvedValue([
  { Field: "ProcessLevel1", LabelName: "Process (Level 1)" },
  { Field: "ProcessLevel2", LabelName: "Process (Level 2)" },
  { Field: "ProcessLevel3", LabelName: "Process (Level 3)" }
])

const Program = require("../../model/Program")

jest.mock("../../model/Program", () => ({
  findAll: jest.fn()
}))

Program.findAll.mockResolvedValue([
  { Field: "ProcessLevel1", LabelName: "Process (Level 1)" },
  { Field: "ProcessLevel2", LabelName: "Process (Level 2)" },
  { Field: "ProcessLevel3", LabelName: "Process (Level 3)" }
])

const ProjectOverviewDetails = require("../../model/ProjectOverviewDetails")

jest.mock("../../model/ProjectOverviewDetails", () => ({
  update: jest.fn()
}))

jest.mock("../../model/ClientLabelMapping", () => ({
  update: jest.fn()
}))

ProjectOverviewDetails.update.mockResolvedValue([
  { Field: "ProcessLevel1", LabelName: "Process (Level 1)" },
  { Field: "ProcessLevel2", LabelName: "Process (Level 2)" },
  { Field: "ProcessLevel3", LabelName: "Process (Level 3)" }
])

const ProgramOverviewDetails = require("../../model/ProgramOverviewDetails")

jest.mock("../../model/ProgramOverviewDetails", () => ({
  update: jest.fn()
}))

ProgramOverviewDetails.update.mockResolvedValue([
  { Field: "ProcessLevel1", LabelName: "Process (Level 1)" },
  { Field: "ProcessLevel2", LabelName: "Process (Level 2)" },
  { Field: "ProcessLevel3", LabelName: "Process (Level 3)" }
])

describe("Admin Controller getclient lable details func", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    const mockResult = [
      [{
        ProjectUId: "DF3453-45R456-GT4564-GH5644",
        ci_modified: "2024-03-25",
        comm_modified: "2023-03-25",
        shg_modified: "2023-03-25",
        Name: "TestProject"
      }]
    ]
    sequelize.query.mockResolvedValue(mockResult);
    await ClientLabelMapping.update.mockResolvedValue(true);
  });

  it("Catch Block Error Handling", async () => {
    const error = new Error("Esocket Error");
    sequelize.query.mockResolvedValue(error);
    await expect(getClientLabelDetails()).rejects.toThrow(Error);
  });
});
