const { API_ROLES } = require('@cp/common');
const sequelize = require("../../config/database")
const { updateStakeholderGroup } = require("../../controller/StakeholderGroupTable");

jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
      SELECT: 'select'
    }
  };
});

describe('updateStakeholderGroup', () => {
  let reqBody
  beforeEach(() => {
    reqBody = {
      "level04UId": "8531D1B0-5EDB-405B-8ADC-7B9EE6101B4E",
      "name": "Test Name",
      "groupDesc": "test",
      "motivationsDesc": "test",
      "concernsDesc": "test",
      "tgpsMapZone": "",
      "tgpsLink": "",
      "estNumOfEmp": "TBD",
      "influenceLevel": "Low",
      "involvement": "Low",
      "modifiedBy": "737D3B3A-164D-4A79-BC6D-8B947781C0E2",
      "projectId": "59A86260-471C-4D3E-8CAC-E552EF843A8A"
    }
    roles = [
      API_ROLES.SuperAdmin
    ]
  })
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('success scenario with data', async () => {
    const mockCiResult = [
      [{
        Output_JSON: '[{"OutputMessage":"StakeholderGroup Updated Successfully!","OutputCode":1}]'
      }],
      0
    ];

    sequelize.query.mockResolvedValue("Object Found");
    sequelize.query.mockResolvedValue(mockCiResult);
    const result = await updateStakeholderGroup(reqBody);
    expect(result).toEqual("StakeholderGroup Updated Successfully!");
  });

  it('failure scenario first query gives null', async () => {
    sequelize.query.mockResolvedValue(null);
    await expect(updateStakeholderGroup(reqBody)).rejects.toThrow(Error);
  });

  it('failure scenario db return error', async () => {
    const mockCiResult = [
      [{
        Output_JSON: '[{"OutputMessage":"Error occurred while performing update !   ProjectLevel04 Map no data exists","OutputCode":500}]'
      }],
      0
    ];
    sequelize.query.mockResolvedValue([]);
    sequelize.query.mockResolvedValue(mockCiResult);
    await expect(updateStakeholderGroup(reqBody)).rejects.toThrow(Error);
  });
})