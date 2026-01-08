const { API_ROLES } = require('@cp/common');
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize")
jest.mock('axios');
const axios = require('axios');
jest.mock('../../config/mockSequelize', () => {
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
const {
     getISSAndTGPSResults, getISSAndTGPSResultsV2
} = require('../../controller/StakeholderController')
jest.mock('../../config/database', () => require('../mock-sequelize'))
jest.mock('axios')

describe('getISSAndTGPSResults', () => {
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
  
    const mockContext = {
      log: jest.fn(),
      roles: [
        API_ROLES.SuperAdmin
      ],
      userInfoUId: 'myUserId',
      clientUId: '59A86260-471C-4D3E-8CAC-E552EF843A8A'
    }
    
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it('success scenario with data - empty', async () => {
      const mockResp = { data: {result: {data_array: [['8FF33507-79FF-4B0F-B93C-4EC95B32DBCF','SG','Unsustainable','link',"2012/01/01" ]]}} };
      axios.post.mockResolvedValue(mockResp);
      const mockCiResult = [
        [{stakeholderGroups:'8FF33507-79FF-4B0F-B93C-4EC95B32DBCF'},{businessAreas: '[{"businessAreaId": "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF"}]'}]
      ];
  
      sequelize.query.mockResolvedValue("Object Found");
      sequelize.query.mockResolvedValue(mockCiResult);
      const result = await getISSAndTGPSResults("token", mockCiResult, mockContext);
      let resultExpected = new Map();
      resultExpected.set("8FF33507-79FF-4B0F-B93C-4EC95B32DBCF", "SG");
      expect(result[0]).toEqual(resultExpected);
    });
  
    it('failure scenario first query gives null', async () => {
      sequelize.query.mockResolvedValue(null);
      await expect(getISSAndTGPSResults(reqBody)).rejects.toThrow(Error);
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
      await expect(getISSAndTGPSResults(reqBody)).rejects.toThrow(Error);
    });
  })
  
  describe('getISSAndTGPSResultsV2', () => {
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
  
    const mockContext = {
      log: jest.fn(),
      roles: [
        API_ROLES.SuperAdmin
      ],
      userInfoUId: 'myUserId',
      clientUId: 'FECFE7E7-3223-4FC6-8F14-28F8E43A9B23'
    }
    
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it('success scenario with data - empty', async () => {
      const mockResp = { data: {result: {data_array: [['8FF33507-79FF-4B0F-B93C-4EC95B32DBCF','SG','Unsustainable','link',"2012/01/01" ]]}} };
      axios.post.mockResolvedValue(mockResp);
      const mockCiResult = [
        [{stakeholderGroups:'8FF33507-79FF-4B0F-B93C-4EC95B32DBCF'},{businessAreas: '[{"businessAreaId": "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF"}]'}]
      ];
  
      sequelize.query.mockResolvedValue("Object Found");
      sequelize.query.mockResolvedValue(mockCiResult);
      const result = await getISSAndTGPSResultsV2("token", mockCiResult, mockContext);
      let resultExpected = new Map();
      resultExpected.set("8FF33507-79FF-4B0F-B93C-4EC95B32DBCF", "SG");
      expect(result[0]).toEqual(resultExpected);
    });
  
    it('failure scenario first query gives null', async () => {
      sequelize.query.mockResolvedValue(null);
      await expect(getISSAndTGPSResultsV2(reqBody)).rejects.toThrow(Error);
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
      await expect(getISSAndTGPSResultsV2(reqBody)).rejects.toThrow(Error);
    });
  })


