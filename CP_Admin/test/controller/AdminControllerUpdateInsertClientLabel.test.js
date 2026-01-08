jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize")
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes : {
      RAW : 'raw'
    },
    define: jest.fn()
  };
});

const { updateOrInsertClientLabelData } = require("../../controller/ClientLabelController");

describe('updateOrInsertClientLabelData', () => {
  afterEach(() => {  
    jest.clearAllMocks();
});

it('success scenario with data', async () => {
  const mockSPResult = [
    [
    { "Field": 'location3', "LabelName": 'Locations Level 3' },
    { "Field": 'location2', "LabelName": 'Locations Level 2' },
    { "Field": 'processLevel1', "LabelName": 'pl1' },
    { "Field": 'processLevel3', "LabelName": 'pl3' },
    { "Field": 'level04', "LabelName": 'Level 4' },
    { "Field": 'level03', "LabelName": 'Level 3' },
    { "Field": 'level02', "LabelName": ' Level 2' },
    { "Field": 'level01', "LabelName": ' Level 1' },
    { "Field": 'processLevel2', "LabelName": 'pl2' },
    { "Field": 'location1', "LabelName": 'Locations Level 1' }
    ],0];

    const mockCiResult = {
          "location1": "Locations Level 1",
          "location2": "Locations Level 2",
          "location3": "Locations Level 3",
          "level01": " Level 1",
          "level02": " Level 2",
          "level03": "Level 3",
          "level04": "Level 4",
          "processLevel1": "pl1",
          "processLevel2": "pl2",
          "processLevel3": "pl3"
    }

  sequelize.query.mockResolvedValue(mockSPResult);
  let requestBody = [{
    "field": "processLevel1",
    "labelName": "pl1"
  },
  {
    "field": "processLevel2",
    "labelName": "pl2"
  },
  {
    "field": "processLevel3",
    "labelName": "pl3"
  }]
  const result = await updateOrInsertClientLabelData(requestBody, 'user-id', 'clientid'); 
  expect(result).toEqual(mockCiResult);
});

  it('failure scenario', async () => {
    const mockError = new Error('Some error occured');
    sequelize.query.mockRejectedValue(mockError);
    await expect(updateOrInsertClientLabelData([], "user-id", "clientid")).rejects.toThrow(Error);
  });
})