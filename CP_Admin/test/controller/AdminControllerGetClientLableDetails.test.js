jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize")
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});

const { getClientLabelDetails } = require("../../controller/AdminController");

jest.mock("../../model/ClientLabelMapping", () => ({
  ClientLabelMapping: jest.fn(),
}));

jest.mock("../../model/Project", () => ({
  Project: jest.fn(),
}));

jest.mock("../../model/Program", () => ({
  Program: jest.fn(),
}));

jest.mock("../../model/ProjectOverviewDetails", () => ({
  ProjectOverviewDetails: jest.fn(),
}));

jest.mock("../../model/ProgramOverviewDetails", () => ({
  ProgramOverviewDetails: jest.fn(),
}));

jest.mock("../../model/ProjectPhase", () => ({
  ProjectPhase: jest.fn(),
}));

jest.mock("../../model/ProgramPhase", () => ({
  ProgramPhase: jest.fn(),
}));

describe("Admin Controller getclient lable details func", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    const result = {
      "level01": " Level 1",
      "level02": " Level 2",
      "level03": "Level 3",
      "level04": "Level 4",
      "location1": "Locations Level 1",
      "location2": "Locations Level 2",
      "location3": "Locations Level 3",
      "processLevel1": "Business Process Level 1",
      "processLevel2": "Business Process Level 2",
      "processLevel3": "Business Process Level 3",
    };
    const mockResult = [
      { "Field": 'location3', "LabelName": 'Locations Level 3' },
      { "Field": 'location2', "LabelName": 'Locations Level 2' },
      { "Field": 'processLevel1', "LabelName": 'Business Process Level 1' },
      { "Field": 'processLevel3', "LabelName": 'Business Process Level 3' },
      { "Field": 'level04', "LabelName": 'Level 4' },
      { "Field": 'level03', "LabelName": 'Level 3' },
      { "Field": 'level02', "LabelName": ' Level 2' },
      { "Field": 'level01', "LabelName": ' Level 1' },
      { "Field": 'processLevel2', "LabelName": 'Business Process Level 2' },
      { "Field": 'location1', "LabelName": 'Locations Level 1' }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    let res = await getClientLabelDetails(1);
    expect(res).toEqual(result);
  });

  it("Catch Block Error Handling", async () => {
    const error = new Error("Esocket Error");
    sequelize.query.mockResolvedValue(error);
    await expect(getClientLabelDetails(1)).rejects.toThrow(Error);
  });
});
