const { stringify } = require('@cp/common')
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
jest.mock('@cp/common', () => {
  const originalModule = jest.requireActual('@cp/common'); // Get the actual module for other exports

  return {
    ...originalModule,
    getImpactedStakeholderDataV3: jest.fn()

  };
});
const { API_ROLES } = require('@cp/common');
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
const mockContext = {
  roles: [
    API_ROLES.EnterpriseAdminEditor
  ],
  userInfoUId: 'myUserId',
}

const { getTotalNoOfLevel03, getTotalNoOfStakeholderGroupsV2, getImpactedStakeholderV2, getImpactedStakeholderV3, getPrioritizationData, getNeedAttentionStakeholderForProject, getImpactedStakeholderV4, getImpactedLevel03, getNeedAttentionStakeholderForProgram } = require("../../services/insights");
const constant = require("../../config/constant");

describe("Stakeholder Insights", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario getTotalNoOfLevel03", async () => {
    const mockResult = [
      [{
        level03Count: 2
      }]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getTotalNoOfLevel03("96869-vfnrv-t9vgu89-4564", constant.levels.PROGRAM, sequelize, mockContext);
    expect(result.count).toEqual(2);
  });

  it("Error scenario with getTotalNoOfLevel03", async () => {
    const mockError = new Error('Some error occurred');
    sequelize.query.mockRejectedValue(mockError);
    await expect(getTotalNoOfLevel03("96869-vfnrv-t9vgu89-4564", constant.levels.PROGRAM, sequelize, mockContext)).rejects.toThrow(
      '{funcname:totalNoOfLevel3,message:' + stringify(mockError) + '}'
    )
  });

  //getTotalNoOfStakeholderGroupsV2
  it("success scenario getTotalNoOfStakeholderGroupsV2", async () => {
    const mockResult = [[
      { ProjectID: '7FB7E882-2F45-47B4-A09B-041C0F6242C2', ShgCount: 4 },
      { ProjectID: 'BC7A0DDF-EFFB-4EB7-B324-CD5464D59A10', ShgCount: 25 },
      { ProjectID: '025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D', ShgCount: 17 }
    ]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getTotalNoOfStakeholderGroupsV2(
      "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
      constant.levels.PROGRAM,
      sequelize,
      mockContext
    );
    expect(result).toEqual({ count: 46 });

  });

  it("Error scenario with getTotalNoOfStakeholderGroupsV2", async () => {
    const mockError = new Error('Some error occurred');
    sequelize.query.mockRejectedValue(mockError);
    await expect(getTotalNoOfStakeholderGroupsV2("96869-vfnrv-t9vgu89-4564", constant.levels.PROGRAM, sequelize, mockContext)).rejects.toThrow(
      '{funcname:totalNoOfStakeholderGroupsV2,message:' + stringify(mockError) + '}'
    )
  });

  //getTotalNoOfStakeholderGroupsV2 null scenario
  it("success scenario getTotalNoOfStakeholderGroupsV2 null scenario", async () => {
    const mockResult = [[

    ]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getTotalNoOfStakeholderGroupsV2(
      "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
      constant.levels.PROGRAM,
      sequelize,
      mockContext
    );
    expect(result).toEqual(null);

  });

  //getImpactedStakeholderV2 
  it("success scenario getImpactedStakeholderV2", async () => {
    const mockResult = [[
      {
        ProjectID: 'FD4A2F5F-C81B-4ED4-AA4B-7D9A9DCF8A43',
        People: 2,
        Process: 1,
        Technology: 1,
        StakeholderGroupName: 'Finance Director',
        InfluenceLevel: 2,
        ChangeImpactID: 'F5635ADD-6D2D-4E1D-8FA2-4A7A60BB90D6',
        StakeholderID: 'CD0C8ABB-AC52-4BD2-A4C0-8289B12C630E',
        PerceptionOfChange: 'TBD',
        EstimateNoOfEmployees: '5001+'
      },
      {
        ProjectID: 'FD4A2F5F-C81B-4ED4-AA4B-7D9A9DCF8A43',
        People: 3,
        Process: 4,
        Technology: 1,
        StakeholderGroupName: 'Database Lead',
        InfluenceLevel: 3,
        ChangeImpactID: '5D8FF9CC-6301-4086-91F8-1B06C2AF477D',
        StakeholderID: '38431468-FF83-4525-B21F-883622C220B4',
        PerceptionOfChange: 'TBD',
        EstimateNoOfEmployees: '5001+'
      },
      {
        ProjectID: 'FD4A2F5F-C81B-4ED4-AA4B-7D9A9DCF8A43',
        People: 2,
        Process: 1,
        Technology: 1,
        StakeholderGroupName: 'Finance Executives',
        InfluenceLevel: 2,
        ChangeImpactID: 'E0056D39-B7D0-47FD-8741-9D436F33C373',
        StakeholderID: '15CC4524-C08E-44A9-94CF-997ACCF2A9BC',
        PerceptionOfChange: 'TBD',
        EstimateNoOfEmployees: '51-100'
      },
      {
        ProjectID: '025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D',
        People: 3,
        Process: 3,
        Technology: 4,
        StakeholderGroupName: 'Customer Care',
        InfluenceLevel: 2,
        ChangeImpactID: '28E1B155-E357-48BD-B546-4953F8B610AC',
        StakeholderID: 'B50F2387-86ED-450B-9E38-09DDAFABA934',
        PerceptionOfChange: 'TBD',
        EstimateNoOfEmployees: '51-100'
      },
    ]]

    sequelize.query.mockResolvedValue(mockResult);
    // sequelize.query.mockResolvedValue(mockResult);
    const result = await getImpactedStakeholderV2(
      "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
      constant.levels.PROGRAM,
      'MOST'
      , sequelize,
      mockContext
    );
    expect(result).toEqual({ id: 'B50F2387-86ED-450B-9E38-09DDAFABA934', name: 'Customer Care' });

  });

  //
  it("success scenario getImpactedStakeholderV2 null", async () => {
    const mockResult = [[

    ]
    ]

    sequelize.query.mockResolvedValue(mockResult);
    // sequelize.query.mockResolvedValue(mockResult);
    const result = await getImpactedStakeholderV2(
      "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
      constant.levels.PROGRAM,
      'MOST'
      , sequelize,
      mockContext
    );
    expect(result).toEqual(null);

  });

  //getImpactedStakeholderV3
  it("success scenario getImpactedStakeholderV3 LEAST", async () => {
    const mockResult = [
      [
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 2,
          "Process": 0,
          "Technology": 3,
          "Level03Name": "Sales Office",
          "InfluenceLevel": 1,
          "ChangeImpactID": "8E31D15F-0D99-4E23-A763-26E52D6C32D7",
          "StakeholderID": "A4070D63-FAF9-41F2-AFCE-A9A454E49222",
          "Level03UId": "F2665458-4A8F-48FD-BFDA-3388F7151733",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "11-50"
        },
        {
          "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
          "People": 2,
          "Process": 5,
          "Technology": 0,
          "Level03Name": "Helpdesk",
          "InfluenceLevel": 1,
          "ChangeImpactID": "8AABBDDD-77E7-406C-ABFA-586B52AD1067",
          "StakeholderID": "157F89D7-6AFE-4710-8027-5941B00AB667",
          "Level03UId": "61C4D8B2-BE14-44E7-806A-718F7BBED7FF",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "101-500"
        },
        {
          "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
          "People": 3,
          "Process": 3,
          "Technology": 3,
          "Level03Name": "Helpdesk",
          "InfluenceLevel": 1,
          "ChangeImpactID": "1CE64EF3-AADD-4A98-BC0E-58A0BCB8D874",
          "StakeholderID": "157F89D7-6AFE-4710-8027-5941B00AB667",
          "Level03UId": "61C4D8B2-BE14-44E7-806A-718F7BBED7FF",
          "PerceptionOfChange": "Neutral",
          "EstimateNoOfEmployees": "101-500"
        },
        {
          "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
          "People": 3,
          "Process": 3,
          "Technology": 3,
          "Level03Name": "Project Sponsor Office",
          "InfluenceLevel": 1,
          "ChangeImpactID": "1CE64EF3-AADD-4A98-BC0E-58A0BCB8D874",
          "StakeholderID": "350FB485-2FD0-443C-BE61-65D362893EC1",
          "Level03UId": "895A655A-F5B8-4AEB-AF51-A455B18775A4",
          "PerceptionOfChange": "TBD",
          "EstimateNoOfEmployees": "501-2000"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 2,
          "Process": 1,
          "Technology": 5,
          "Level03Name": "Chief Executive Officer Office",
          "InfluenceLevel": 1,
          "ChangeImpactID": "55766B15-E04C-4301-A5BD-8D50286759A7",
          "StakeholderID": "C41D32F0-B7EE-4C91-926F-8AF6A0959639",
          "Level03UId": "AF297916-54BF-4EC1-B73F-F593480A052D",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "1-10"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 4,
          "Process": 4,
          "Technology": 1,
          "Level03Name": "Chief Executive Officer Office",
          "InfluenceLevel": 1,
          "ChangeImpactID": "4BC9A34B-A307-47DE-96BD-D60B42C09B45",
          "StakeholderID": "C41D32F0-B7EE-4C91-926F-8AF6A0959639",
          "Level03UId": "AF297916-54BF-4EC1-B73F-F593480A052D",
          "PerceptionOfChange": "Neutral",
          "EstimateNoOfEmployees": "1-10"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 2,
          "Process": 0,
          "Technology": 3,
          "Level03Name": "Chief Operations Office",
          "InfluenceLevel": 2,
          "ChangeImpactID": "8E31D15F-0D99-4E23-A763-26E52D6C32D7",
          "StakeholderID": "2D217EE9-2102-429B-A5E1-B89AE42281DF",
          "Level03UId": "DB351932-DC63-42D9-9859-840CFC0DD83A",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "TBD"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 4,
          "Process": 2,
          "Technology": 1,
          "Level03Name": "Training Office",
          "InfluenceLevel": 2,
          "ChangeImpactID": "BB88B348-F6E5-43FA-9FD4-335DA4F417C7",
          "StakeholderID": "2886F42E-29DA-4242-915F-C3210BB11C01",
          "Level03UId": "0539C9E5-700C-4480-8CE7-3B041E5805BA",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "51-100"
        },
        {
          "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
          "People": 0,
          "Process": 0,
          "Technology": 0,
          "Level03Name": "IT Director's Office",
          "InfluenceLevel": 2,
          "ChangeImpactID": "44266860-86DF-4F33-93EA-4C062173E7A0",
          "StakeholderID": "3DAC6344-006B-44EC-97D6-AD0F0FB6BE17",
          "Level03UId": "028042CD-4AB3-4C2C-81B7-51600F7F8856",
          "PerceptionOfChange": "Positive",
          "EstimateNoOfEmployees": "5001+"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 0,
          "Process": 4,
          "Technology": 4,
          "Level03Name": "Training Office",
          "InfluenceLevel": 2,
          "ChangeImpactID": "FCF6F760-6E2F-41B5-AADF-545A14629BDD",
          "StakeholderID": "2886F42E-29DA-4242-915F-C3210BB11C01",
          "Level03UId": "0539C9E5-700C-4480-8CE7-3B041E5805BA",
          "PerceptionOfChange": "Positive",
          "EstimateNoOfEmployees": "51-100"
        }
      ]
    ]
    sequelize.query.mockResolvedValue(mockResult);
    const mockedResponse = {
      id: '8A57FAC9-4A7E-4CB6-912C-B7E69E954521',
      name: 'Project Manager Office'
    }

    // Set the mock function to return the mocked response
    const { getImpactedStakeholderDataV3 } = require('@cp/common');
    getImpactedStakeholderDataV3.mockResolvedValue(mockedResponse);

    const result = await getImpactedStakeholderV3(
      "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
      constant.levels.PROGRAM,
      'LEAST'
      , sequelize,
      mockContext
    );
    expect(result).toEqual({
      id: '8A57FAC9-4A7E-4CB6-912C-B7E69E954521',
      name: 'Project Manager Office'
    });

  });

  //getImpactedStakeholderV3 MOST
  it("success scenario getImpactedStakeholderV3 MOST", async () => {
    const mockResult = [
      [
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 2,
          "Process": 0,
          "Technology": 3,
          "Level03Name": "Sales Office",
          "InfluenceLevel": 1,
          "ChangeImpactID": "8E31D15F-0D99-4E23-A763-26E52D6C32D7",
          "StakeholderID": "A4070D63-FAF9-41F2-AFCE-A9A454E49222",
          "Level03UId": "F2665458-4A8F-48FD-BFDA-3388F7151733",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "11-50"
        },
        {
          "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
          "People": 2,
          "Process": 5,
          "Technology": 0,
          "Level03Name": "Helpdesk",
          "InfluenceLevel": 1,
          "ChangeImpactID": "8AABBDDD-77E7-406C-ABFA-586B52AD1067",
          "StakeholderID": "157F89D7-6AFE-4710-8027-5941B00AB667",
          "Level03UId": "61C4D8B2-BE14-44E7-806A-718F7BBED7FF",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "101-500"
        },
        {
          "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
          "People": 3,
          "Process": 3,
          "Technology": 3,
          "Level03Name": "Helpdesk",
          "InfluenceLevel": 1,
          "ChangeImpactID": "1CE64EF3-AADD-4A98-BC0E-58A0BCB8D874",
          "StakeholderID": "157F89D7-6AFE-4710-8027-5941B00AB667",
          "Level03UId": "61C4D8B2-BE14-44E7-806A-718F7BBED7FF",
          "PerceptionOfChange": "Neutral",
          "EstimateNoOfEmployees": "101-500"
        },
        {
          "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
          "People": 3,
          "Process": 3,
          "Technology": 3,
          "Level03Name": "Project Sponsor Office",
          "InfluenceLevel": 1,
          "ChangeImpactID": "1CE64EF3-AADD-4A98-BC0E-58A0BCB8D874",
          "StakeholderID": "350FB485-2FD0-443C-BE61-65D362893EC1",
          "Level03UId": "895A655A-F5B8-4AEB-AF51-A455B18775A4",
          "PerceptionOfChange": "TBD",
          "EstimateNoOfEmployees": "501-2000"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 2,
          "Process": 1,
          "Technology": 5,
          "Level03Name": "Chief Executive Officer Office",
          "InfluenceLevel": 1,
          "ChangeImpactID": "55766B15-E04C-4301-A5BD-8D50286759A7",
          "StakeholderID": "C41D32F0-B7EE-4C91-926F-8AF6A0959639",
          "Level03UId": "AF297916-54BF-4EC1-B73F-F593480A052D",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "1-10"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 4,
          "Process": 4,
          "Technology": 1,
          "Level03Name": "Chief Executive Officer Office",
          "InfluenceLevel": 1,
          "ChangeImpactID": "4BC9A34B-A307-47DE-96BD-D60B42C09B45",
          "StakeholderID": "C41D32F0-B7EE-4C91-926F-8AF6A0959639",
          "Level03UId": "AF297916-54BF-4EC1-B73F-F593480A052D",
          "PerceptionOfChange": "Neutral",
          "EstimateNoOfEmployees": "1-10"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 2,
          "Process": 0,
          "Technology": 3,
          "Level03Name": "Chief Operations Office",
          "InfluenceLevel": 2,
          "ChangeImpactID": "8E31D15F-0D99-4E23-A763-26E52D6C32D7",
          "StakeholderID": "2D217EE9-2102-429B-A5E1-B89AE42281DF",
          "Level03UId": "DB351932-DC63-42D9-9859-840CFC0DD83A",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "TBD"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 4,
          "Process": 2,
          "Technology": 1,
          "Level03Name": "Training Office",
          "InfluenceLevel": 2,
          "ChangeImpactID": "BB88B348-F6E5-43FA-9FD4-335DA4F417C7",
          "StakeholderID": "2886F42E-29DA-4242-915F-C3210BB11C01",
          "Level03UId": "0539C9E5-700C-4480-8CE7-3B041E5805BA",
          "PerceptionOfChange": "Negative",
          "EstimateNoOfEmployees": "51-100"
        },
        {
          "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
          "People": 0,
          "Process": 0,
          "Technology": 0,
          "Level03Name": "IT Director's Office",
          "InfluenceLevel": 2,
          "ChangeImpactID": "44266860-86DF-4F33-93EA-4C062173E7A0",
          "StakeholderID": "3DAC6344-006B-44EC-97D6-AD0F0FB6BE17",
          "Level03UId": "028042CD-4AB3-4C2C-81B7-51600F7F8856",
          "PerceptionOfChange": "Positive",
          "EstimateNoOfEmployees": "5001+"
        },
        {
          "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
          "People": 0,
          "Process": 4,
          "Technology": 4,
          "Level03Name": "Training Office",
          "InfluenceLevel": 2,
          "ChangeImpactID": "FCF6F760-6E2F-41B5-AADF-545A14629BDD",
          "StakeholderID": "2886F42E-29DA-4242-915F-C3210BB11C01",
          "Level03UId": "0539C9E5-700C-4480-8CE7-3B041E5805BA",
          "PerceptionOfChange": "Positive",
          "EstimateNoOfEmployees": "51-100"
        }
      ]
    ]
    sequelize.query.mockResolvedValue(mockResult);
    const mockedResponse = {
      id: '8A57FAC9-4A7E-4CB6-912C-B7E69E954521',
      name: 'Project Manager Office'
    }

    // Set the mock function to return the mocked response
    const { getImpactedStakeholderDataV3 } = require('@cp/common');
    getImpactedStakeholderDataV3.mockResolvedValue(mockedResponse);

    const result = await getImpactedStakeholderV3(
      "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
      constant.levels.PROGRAM,
      'MOST'
      , sequelize,
      mockContext
    );
    expect(result.name).toEqual('Project Manager Office');

  });



  //getImpactedStakeholderV3 null
  //   it("success scenario getImpactedStakeholderV3 MOST", async () => {
  //     const mockResult =  [
  //       [
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 2,
  //             "Process": 0,
  //             "Technology": 3,
  //             "Level03Name": "Sales Office",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "8E31D15F-0D99-4E23-A763-26E52D6C32D7",
  //             "StakeholderID": "A4070D63-FAF9-41F2-AFCE-A9A454E49222",
  //             "Level03UId": "F2665458-4A8F-48FD-BFDA-3388F7151733",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "11-50"
  //         },
  //         {
  //             "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
  //             "People": 2,
  //             "Process": 5,
  //             "Technology": 0,
  //             "Level03Name": "Helpdesk",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "8AABBDDD-77E7-406C-ABFA-586B52AD1067",
  //             "StakeholderID": "157F89D7-6AFE-4710-8027-5941B00AB667",
  //             "Level03UId": "61C4D8B2-BE14-44E7-806A-718F7BBED7FF",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "101-500"
  //         },
  //         {
  //             "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
  //             "People": 3,
  //             "Process": 3,
  //             "Technology": 3,
  //             "Level03Name": "Helpdesk",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "1CE64EF3-AADD-4A98-BC0E-58A0BCB8D874",
  //             "StakeholderID": "157F89D7-6AFE-4710-8027-5941B00AB667",
  //             "Level03UId": "61C4D8B2-BE14-44E7-806A-718F7BBED7FF",
  //             "PerceptionOfChange": "Neutral",
  //             "EstimateNoOfEmployees": "101-500"
  //         },
  //         {
  //             "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
  //             "People": 3,
  //             "Process": 3,
  //             "Technology": 3,
  //             "Level03Name": "Project Sponsor Office",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "1CE64EF3-AADD-4A98-BC0E-58A0BCB8D874",
  //             "StakeholderID": "350FB485-2FD0-443C-BE61-65D362893EC1",
  //             "Level03UId": "895A655A-F5B8-4AEB-AF51-A455B18775A4",
  //             "PerceptionOfChange": "TBD",
  //             "EstimateNoOfEmployees": "501-2000"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 2,
  //             "Process": 1,
  //             "Technology": 5,
  //             "Level03Name": "Chief Executive Officer Office",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "55766B15-E04C-4301-A5BD-8D50286759A7",
  //             "StakeholderID": "C41D32F0-B7EE-4C91-926F-8AF6A0959639",
  //             "Level03UId": "AF297916-54BF-4EC1-B73F-F593480A052D",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "1-10"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 4,
  //             "Process": 4,
  //             "Technology": 1,
  //             "Level03Name": "Chief Executive Officer Office",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "4BC9A34B-A307-47DE-96BD-D60B42C09B45",
  //             "StakeholderID": "C41D32F0-B7EE-4C91-926F-8AF6A0959639",
  //             "Level03UId": "AF297916-54BF-4EC1-B73F-F593480A052D",
  //             "PerceptionOfChange": "Neutral",
  //             "EstimateNoOfEmployees": "1-10"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 2,
  //             "Process": 0,
  //             "Technology": 3,
  //             "Level03Name": "Chief Operations Office",
  //             "InfluenceLevel": 2,
  //             "ChangeImpactID": "8E31D15F-0D99-4E23-A763-26E52D6C32D7",
  //             "StakeholderID": "2D217EE9-2102-429B-A5E1-B89AE42281DF",
  //             "Level03UId": "DB351932-DC63-42D9-9859-840CFC0DD83A",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "TBD"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 4,
  //             "Process": 2,
  //             "Technology": 1,
  //             "Level03Name": "Training Office",
  //             "InfluenceLevel": 2,
  //             "ChangeImpactID": "BB88B348-F6E5-43FA-9FD4-335DA4F417C7",
  //             "StakeholderID": "2886F42E-29DA-4242-915F-C3210BB11C01",
  //             "Level03UId": "0539C9E5-700C-4480-8CE7-3B041E5805BA",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "51-100"
  //         },
  //         {
  //             "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
  //             "People": 0,
  //             "Process": 0,
  //             "Technology": 0,
  //             "Level03Name": "IT Director's Office",
  //             "InfluenceLevel": 2,
  //             "ChangeImpactID": "44266860-86DF-4F33-93EA-4C062173E7A0",
  //             "StakeholderID": "3DAC6344-006B-44EC-97D6-AD0F0FB6BE17",
  //             "Level03UId": "028042CD-4AB3-4C2C-81B7-51600F7F8856",
  //             "PerceptionOfChange": "Positive",
  //             "EstimateNoOfEmployees": "5001+"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 0,
  //             "Process": 4,
  //             "Technology": 4,
  //             "Level03Name": "Training Office",
  //             "InfluenceLevel": 2,
  //             "ChangeImpactID": "FCF6F760-6E2F-41B5-AADF-545A14629BDD",
  //             "StakeholderID": "2886F42E-29DA-4242-915F-C3210BB11C01",
  //             "Level03UId": "0539C9E5-700C-4480-8CE7-3B041E5805BA",
  //             "PerceptionOfChange": "Positive",
  //             "EstimateNoOfEmployees": "51-100"
  //         }
  //     ] 
  //     ]
  //        sequelize.query.mockResolvedValue(mockResult);
  //        const mockedResponse=  {
  //         id: '8A57FAC9-4A7E-4CB6-912C-B7E69E954521',
  //          name: 'Project Manager Office'
  //         }

  //             // Set the mock function to return the mocked response
  //         const { getImpactedStakeholderDataV3 } = require('@cp/common');
  //        getImpactedStakeholderDataV3.mockResolvedValue(mockedResponse);
  //        const result = await getImpactedStakeholderV3(
  //         "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
  //         constant.levels.PROGRAM,
  //         'MOST'
  // ,        sequelize,
  //         mockContext
  //       );
  //       console.log(result,'res+++#####')
  //       expect(result).toEqual({ id: '8A57FAC9-4A7E-4CB6-912C-B7E69E954521', name: 'Project Manager Office' } );

  //   });

  //getImpactedStakeholderV3
  //   it("success scenario getImpactedStakeholderV3 project", async () => {
  //     const mockResult =  [
  //       [
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 2,
  //             "Process": 0,
  //             "Technology": 3,
  //             "Level03Name": "Sales Office",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "8E31D15F-0D99-4E23-A763-26E52D6C32D7",
  //             "StakeholderID": "A4070D63-FAF9-41F2-AFCE-A9A454E49222",
  //             "Level03UId": "F2665458-4A8F-48FD-BFDA-3388F7151733",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "11-50"
  //         },
  //         {
  //             "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
  //             "People": 2,
  //             "Process": 5,
  //             "Technology": 0,
  //             "Level03Name": "Helpdesk",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "8AABBDDD-77E7-406C-ABFA-586B52AD1067",
  //             "StakeholderID": "157F89D7-6AFE-4710-8027-5941B00AB667",
  //             "Level03UId": "61C4D8B2-BE14-44E7-806A-718F7BBED7FF",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "101-500"
  //         },
  //         {
  //             "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
  //             "People": 3,
  //             "Process": 3,
  //             "Technology": 3,
  //             "Level03Name": "Helpdesk",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "1CE64EF3-AADD-4A98-BC0E-58A0BCB8D874",
  //             "StakeholderID": "157F89D7-6AFE-4710-8027-5941B00AB667",
  //             "Level03UId": "61C4D8B2-BE14-44E7-806A-718F7BBED7FF",
  //             "PerceptionOfChange": "Neutral",
  //             "EstimateNoOfEmployees": "101-500"
  //         },
  //         {
  //             "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
  //             "People": 3,
  //             "Process": 3,
  //             "Technology": 3,
  //             "Level03Name": "Project Sponsor Office",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "1CE64EF3-AADD-4A98-BC0E-58A0BCB8D874",
  //             "StakeholderID": "350FB485-2FD0-443C-BE61-65D362893EC1",
  //             "Level03UId": "895A655A-F5B8-4AEB-AF51-A455B18775A4",
  //             "PerceptionOfChange": "TBD",
  //             "EstimateNoOfEmployees": "501-2000"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 2,
  //             "Process": 1,
  //             "Technology": 5,
  //             "Level03Name": "Chief Executive Officer Office",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "55766B15-E04C-4301-A5BD-8D50286759A7",
  //             "StakeholderID": "C41D32F0-B7EE-4C91-926F-8AF6A0959639",
  //             "Level03UId": "AF297916-54BF-4EC1-B73F-F593480A052D",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "1-10"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 4,
  //             "Process": 4,
  //             "Technology": 1,
  //             "Level03Name": "Chief Executive Officer Office",
  //             "InfluenceLevel": 1,
  //             "ChangeImpactID": "4BC9A34B-A307-47DE-96BD-D60B42C09B45",
  //             "StakeholderID": "C41D32F0-B7EE-4C91-926F-8AF6A0959639",
  //             "Level03UId": "AF297916-54BF-4EC1-B73F-F593480A052D",
  //             "PerceptionOfChange": "Neutral",
  //             "EstimateNoOfEmployees": "1-10"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 2,
  //             "Process": 0,
  //             "Technology": 3,
  //             "Level03Name": "Chief Operations Office",
  //             "InfluenceLevel": 2,
  //             "ChangeImpactID": "8E31D15F-0D99-4E23-A763-26E52D6C32D7",
  //             "StakeholderID": "2D217EE9-2102-429B-A5E1-B89AE42281DF",
  //             "Level03UId": "DB351932-DC63-42D9-9859-840CFC0DD83A",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "TBD"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 4,
  //             "Process": 2,
  //             "Technology": 1,
  //             "Level03Name": "Training Office",
  //             "InfluenceLevel": 2,
  //             "ChangeImpactID": "BB88B348-F6E5-43FA-9FD4-335DA4F417C7",
  //             "StakeholderID": "2886F42E-29DA-4242-915F-C3210BB11C01",
  //             "Level03UId": "0539C9E5-700C-4480-8CE7-3B041E5805BA",
  //             "PerceptionOfChange": "Negative",
  //             "EstimateNoOfEmployees": "51-100"
  //         },
  //         {
  //             "ProjectID": "6619363C-BF53-4CF8-BFB5-1454C113DA82",
  //             "People": 0,
  //             "Process": 0,
  //             "Technology": 0,
  //             "Level03Name": "IT Director's Office",
  //             "InfluenceLevel": 2,
  //             "ChangeImpactID": "44266860-86DF-4F33-93EA-4C062173E7A0",
  //             "StakeholderID": "3DAC6344-006B-44EC-97D6-AD0F0FB6BE17",
  //             "Level03UId": "028042CD-4AB3-4C2C-81B7-51600F7F8856",
  //             "PerceptionOfChange": "Positive",
  //             "EstimateNoOfEmployees": "5001+"
  //         },
  //         {
  //             "ProjectID": "637CEC05-3DA7-4F52-ADCA-6A15C735E19C",
  //             "People": 0,
  //             "Process": 4,
  //             "Technology": 4,
  //             "Level03Name": "Training Office",
  //             "InfluenceLevel": 2,
  //             "ChangeImpactID": "FCF6F760-6E2F-41B5-AADF-545A14629BDD",
  //             "StakeholderID": "2886F42E-29DA-4242-915F-C3210BB11C01",
  //             "Level03UId": "0539C9E5-700C-4480-8CE7-3B041E5805BA",
  //             "PerceptionOfChange": "Positive",
  //             "EstimateNoOfEmployees": "51-100"
  //         }
  //     ] 
  //     ]
  //        sequelize.query.mockResolvedValue(mockResult);
  //        const mockedResponse= {
  //         id: '8A57FAC9-4A7E-4CB6-912C-B7E69E954521',
  //          name: 'Project Manager Office'
  //         }

  //             // Set the mock function to return the mocked response
  // const { getImpactedStakeholderDataV3 } = require('@cp/common');
  // getImpactedStakeholderDataV3.mockResolvedValue(mockedResponse);

  //        const result = await getImpactedStakeholderV3(
  //         "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
  //         constant.levels.PROJECT,
  //         'MOST'
  // ,        sequelize,
  //         mockContext
  //       );



  //       console.log(result,'*********************')
  //       expect(result).toEqual({ id: '8A57FAC9-4A7E-4CB6-912C-B7E69E954521',
  //      name: 'Project Manager Office' } );

  //   });


  //getImpactedStakeholderV3
  it("success scenario getImpactedStakeholderV3 nul scenario", async () => {
    const mockResult = [[]]
    sequelize.query.mockResolvedValue(mockResult);

    const result = await getImpactedStakeholderV3(
      "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
      constant.levels.PROGRAM,
      'LEAST'
      , sequelize,
      mockContext
    );
    expect(result).toEqual(null);

  });

  it("Error scenario with getImpactedStakeholderV3", async () => {
    const mockError = new Error('Some error occurred');
    sequelize.query.mockRejectedValue(mockError);
    await expect(getImpactedStakeholderV3("96869-vfnrv-t9vgu89-4564", constant.levels.PROGRAM, 'LEAST', sequelize, mockContext)).rejects.toThrow(
      '{funcname:getImpactedStakeholderV3,message:' + stringify(mockError) + '}'
    )
  });

  it("Error scenario with getImpactedStakeholderV2", async () => {
    const mockError = new Error('Some error occurred');
    sequelize.query.mockRejectedValue(mockError);
    await expect(getImpactedStakeholderV2("96869-vfnrv-t9vgu89-4564", constant.levels.PROGRAM, 'LEAST', sequelize, mockContext)).rejects.toThrow(
      '{funcname:getImpactedStakeholderV2,message:' + stringify(mockError) + '}'
    )
  });

  //getPrioritizationData 
  it("success scenario getPrioritizationData", async () => {
    const filterObj = {
      workstreams: '',
      stakeholders: '',
      location1: '',
      location2: '',
      location3: '',
      bph1: '',
      bph2: '',
      bph3: '',
      orgUIds: '',
      baUIds: '',
      sbaUIds: '',
    };
    const mockResult = [[
      {
        avgScoresJSON: "[{\"id\":\"C8173FA9-04B3-4CA3-8B97-B9E0DCED69EE\",\"name\":\"A1\",\"level\":1.000000000000000e+000,\"avgPPTScore\":1.551282051282051e+000,\"avgPeopleScore\":1.538461538461539e+000,\"avgProcessScore\":1.307692307692308e+000,\"avgTechnologyScore\":1.807692307692308e+000,\"rawChangeIntensity\":4.033333333333333e+001},{\"id\":\"00878E84-373B-41F8-BC19-060B516FF648\",\"name\":\"Business Process Teams2\",\"level\":1.000000000000000e+000,\"avgPPTScore\":1.396624472573840e+000,\"avgPeopleScore\":1.316455696202532e+000,\"avgProcessScore\":1.379746835443038e+000,\"avgTechnologyScore\":1.493670886075949e+000,\"rawChangeIntensity\":1.103333333333333e+002},{\"id\":\"F9E10DD3-06F8-41A3-9F63-DF64900100C5\",\"name\":\"Executive Leadership\",\"level\":1.000000000000000e+000,\"avgPPTScore\":1.497777777777777e+000,\"avgPeopleScore\":1.493333333333333e+000,\"avgProcessScore\":1.506666666666667e+000,\"avgTechnologyScore\":1.493333333333333e+000,\"rawChangeIntensity\":1.123333333333333e+002},{\"id\":\"E7FA08D8-EDB6-47A5-A995-19F01C10C8AE\",\"name\":\"IT Department\",\"level\":1.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"B831FAFF-C29C-4112-9E85-DFB38AEF60F7\",\"name\":\"Project Management\",\"level\":1.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"13D1AAFC-0884-43AA-A22A-1D6995DDDFD7\",\"name\":\"SAP Steering Committee\",\"level\":1.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"A8F0B6B7-C813-4B8C-A15F-79815BA848BF\",\"name\":\"Support and Training\",\"level\":1.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"6D1EFBD5-3F42-442D-8529-940FBE18ABDC\",\"name\":\"B1\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.551282051282051e+000,\"avgPeopleScore\":1.538461538461539e+000,\"avgProcessScore\":1.307692307692308e+000,\"avgTechnologyScore\":1.807692307692308e+000,\"rawChangeIntensity\":4.033333333333333e+001},{\"id\":\"B79D9DEB-C559-43E3-B9DA-22224D11C020\",\"name\":\"Change Lead\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"09532931-2026-4972-9F25-9A12C94CEA93\",\"name\":\"Corporate Leadership\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.497777777777777e+000,\"avgPeopleScore\":1.493333333333333e+000,\"avgProcessScore\":1.506666666666667e+000,\"avgTechnologyScore\":1.493333333333333e+000,\"rawChangeIntensity\":1.123333333333333e+002},{\"id\":\"B2E91C19-0BE6-4509-B094-C6056F7A2D0C\",\"name\":\"Finance Team\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.258706467661692e+000,\"avgPeopleScore\":1.223880597014925e+000,\"avgProcessScore\":1.268656716417911e+000,\"avgTechnologyScore\":1.283582089552239e+000,\"rawChangeIntensity\":8.433333333333334e+001},{\"id\":\"6F27F135-20D8-42C7-872F-53C6C8AC580E\",\"name\":\"Functional Leadership\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"5B1E2D50-446B-4300-87C6-101ABDDCAA88\",\"name\":\"HR Team2\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.398692810457516e+000,\"avgPeopleScore\":1.372549019607843e+000,\"avgProcessScore\":1.411764705882353e+000,\"avgTechnologyScore\":1.411764705882353e+000,\"rawChangeIntensity\":7.133333333333333e+001},{\"id\":\"D3FAFCDA-0186-4FD3-967F-418E27422FCD\",\"name\":\"IT Leadership\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"2F54EF7E-06DF-4769-8540-A5E3EC10D3AD\",\"name\":\"Operations Team\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"B0BA0CE2-4484-49C3-AE03-D71BEC6B5E1F\",\"name\":\"Project Leadership\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"9E5F8648-D9AF-4E2A-B225-17B6625DAD80\",\"name\":\"Sales and Marketing Team\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.384615384615384e+000,\"avgPeopleScore\":1.423076923076923e+000,\"avgProcessScore\":1.423076923076923e+000,\"avgTechnologyScore\":1.307692307692308e+000,\"rawChangeIntensity\":7.199999999999999e+001},{\"id\":\"6F9227C6-B51A-4F60-90A2-AF79652D1A11\",\"name\":\"Steering Leadership\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"1FF65387-34BB-4E75-B0BB-1F792B1EEFF3\",\"name\":\"Steering members\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"F167150A-0933-4510-B458-2706E6BD4184\",\"name\":\"Support Team\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"CCCC3673-5749-46BC-B76C-93B0522085E9\",\"name\":\"Training Team\",\"level\":2.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"F57840DE-262F-4B41-B49A-F7431A0C043F\",\"name\":\"Accounting\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.258706467661692e+000,\"avgPeopleScore\":1.223880597014925e+000,\"avgProcessScore\":1.268656716417911e+000,\"avgTechnologyScore\":1.283582089552239e+000,\"rawChangeIntensity\":8.433333333333334e+001},{\"id\":\"212DFC62-514A-4289-9FB3-3C30263CA1E5\",\"name\":\"C1\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.551282051282051e+000,\"avgPeopleScore\":1.538461538461539e+000,\"avgProcessScore\":1.307692307692308e+000,\"avgTechnologyScore\":1.807692307692308e+000,\"rawChangeIntensity\":4.033333333333333e+001},{\"id\":\"12A87C49-0AA3-4B23-928B-21D58D1B4D62\",\"name\":\"Change Management Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"78E8FD89-09CD-4220-9FB6-F0D9FFDAF8BE\",\"name\":\"Chief Executive Officer Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.432835820895522e+000,\"avgPeopleScore\":1.477611940298508e+000,\"avgProcessScore\":1.373134328358209e+000,\"avgTechnologyScore\":1.447761194029851e+000,\"rawChangeIntensity\":9.599999999999997e+001},{\"id\":\"2928D73C-A691-406B-BF6E-A5730AEC3D2C\",\"name\":\"Chief Financial Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.553672316384180e+000,\"avgPeopleScore\":1.508474576271186e+000,\"avgProcessScore\":1.644067796610170e+000,\"avgTechnologyScore\":1.508474576271186e+000,\"rawChangeIntensity\":9.166666666666664e+001},{\"id\":\"F128CAC8-B450-4EF3-9979-F54A12D0AD22\",\"name\":\"Chief Information Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"E62C9FFE-DB40-4F8C-B7CB-B570BEE84269\",\"name\":\"Chief Information Officee\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"503194C5-0041-4F95-A465-4AA8D49F9C01\",\"name\":\"Chief Operations Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"B0DEDD82-169E-44A5-8669-B5A17A877505\",\"name\":\"Chief Technology Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"3792E842-B3AF-490D-B7B8-0F6F834981FE\",\"name\":\"Database Administrators Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"91AE33B7-F573-44B5-A637-96CFE30F23CD\",\"name\":\"Finance Director office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"3DD0BC85-9332-40DA-8020-49A7C33C068C\",\"name\":\"Finance Executive Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"E45E3D20-139E-4886-BAEF-5D718387611C\",\"name\":\"Financial Analysts pool\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"D548FAEB-AE43-4971-BA8D-8586DE18909B\",\"name\":\"Frontline Employees Board\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"F0688C9C-6FC3-4849-9B40-DF363D5F1F35\",\"name\":\"Helpdesk\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"1750DAFC-F275-4B73-BEF8-3A44155878A0\",\"name\":\"HR Director's Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.326388888888889e+000,\"avgPeopleScore\":1.375000000000000e+000,\"avgProcessScore\":1.354166666666667e+000,\"avgTechnologyScore\":1.250000000000000e+000,\"rawChangeIntensity\":6.366666666666668e+001},{\"id\":\"0623CED7-1B31-4455-BCEB-1E886B67A30F\",\"name\":\"HR Managers Pool2\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.361111111111111e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.395833333333333e+000,\"avgTechnologyScore\":1.354166666666667e+000,\"rawChangeIntensity\":6.533333333333334e+001},{\"id\":\"409ECCBF-0A68-4E6E-A826-9615BC579661\",\"name\":\"IT Director's Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"6B3504C6-C15E-4835-A4F9-D84A53695D6F\",\"name\":\"IT Executive Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"B8F49247-8CEB-4710-B53C-EBCB61A203BB\",\"name\":\"Marketing Director Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"78C95BD7-7555-42AB-BFD8-31EE2641DE50\",\"name\":\"Network Administrators office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"61B74DE9-9BB3-4A45-B384-BB0377439C88\",\"name\":\"Operations Director Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"CE5E3930-78BF-46C2-A313-127A573A575F\",\"name\":\"Operations Managers Board\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"72556A02-7D21-48C6-A9D4-2266B5D73240\",\"name\":\"Project Coordinator\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"EC5061B1-09FA-4C76-BB20-215C370F75B9\",\"name\":\"Project Manager Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"01CD324F-66A0-4BA0-A886-54E09DF59D57\",\"name\":\"Project Sponsor Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"E7213FAD-5FC7-492C-9827-AD3776707922\",\"name\":\"Quality Assurance Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"E9785C69-4CF9-4C84-837C-F0BEA52FC7B2\",\"name\":\"Sales Director's Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"98F50650-5C8E-4795-9411-1BE02B37486C\",\"name\":\"Sales Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.384615384615384e+000,\"avgPeopleScore\":1.423076923076923e+000,\"avgProcessScore\":1.423076923076923e+000,\"avgTechnologyScore\":1.307692307692308e+000,\"rawChangeIntensity\":7.199999999999999e+001},{\"id\":\"F3B90D21-9DA4-40A1-BE55-EB70AA07C0F7\",\"name\":\"Security\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"AF03119F-A511-441F-898C-854B6838A315\",\"name\":\"Steering Committee Chair Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"60254516-3AA0-4493-84D2-33EB85A49885\",\"name\":\"System Administrators Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"8CF29818-6349-4E60-A84F-0CF0C746B823\",\"name\":\"Trainers Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"CA11E4DF-CBA0-4537-9A97-4E6D0F640A96\",\"name\":\"Training Office\",\"level\":3.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"59E108C1-992B-4639-9DB9-8ED19C369904\",\"name\":\"3rd test today 6202024\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.095238095238096e+000,\"avgPeopleScore\":8.214285714285714e-001,\"avgProcessScore\":1.071428571428571e+000,\"avgTechnologyScore\":1.392857142857143e+000,\"rawChangeIntensity\":3.066666666666668e+001},{\"id\":\"9455D3B1-2C40-4BD3-9124-0980CBCEC52F\",\"name\":\"Accountants\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.281481481481482e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.177777777777778e+000,\"rawChangeIntensity\":5.766666666666667e+001},{\"id\":\"53718F84-95D0-4406-BECE-F8DBC38EE698\",\"name\":\"CEO\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.551282051282051e+000,\"avgPeopleScore\":1.538461538461539e+000,\"avgProcessScore\":1.307692307692308e+000,\"avgTechnologyScore\":1.807692307692308e+000,\"rawChangeIntensity\":4.033333333333333e+001},{\"id\":\"21AB0DE3-1C00-41FC-8D7B-20FF0C66252F\",\"name\":\"CFO\",\"level\":4.000000000000000e+000,\"avgPPTScore\":2.111111111111111e+000,\"avgPeopleScore\":1.777777777777778e+000,\"avgProcessScore\":2.333333333333334e+000,\"avgTechnologyScore\":2.222222222222222e+000,\"rawChangeIntensity\":3.800000000000000e+001},{\"id\":\"EF4A0DE3-5CB6-4DB5-92BD-D99E36F6493D\",\"name\":\"Change team\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.444444444444444e+000,\"avgPeopleScore\":1.333333333333333e+000,\"avgProcessScore\":2.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":4.333333333333333e+000},{\"id\":\"C590D502-0B6D-4FCA-8B76-60B45707B503\",\"name\":\"ES_TEST_21\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"286463E9-E427-4B20-86DA-698F446EDEBE\",\"name\":\"HR director\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.555555555555556e+000,\"avgPeopleScore\":1.666666666666667e+000,\"avgProcessScore\":1.333333333333333e+000,\"avgTechnologyScore\":1.666666666666667e+000,\"rawChangeIntensity\":9.333333333333334e+000},{\"id\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"name\":\"M\\/MU Leads - S&C - Sustainability?Services\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"98016CBA-BFE7-4224-9E48-867D02350B51\",\"name\":\"Sales Representative\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.703703703703704e+000,\"avgPeopleScore\":1.666666666666667e+000,\"avgProcessScore\":1.666666666666667e+000,\"avgTechnologyScore\":1.777777777777778e+000,\"rawChangeIntensity\":1.533333333333333e+001},{\"id\":\"D26969AA-78F5-47E0-B2CA-1B6A53CBD9C9\",\"name\":\"Test\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"E0336785-D4E1-44B7-81F0-9BFCD8B052D4\",\"name\":\"Test 112924\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"C325AC3A-E09A-40C4-9742-29ADA5EB2D24\",\"name\":\"Test 291124 2nd\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"7F848E88-1226-40D5-84CB-C26EC15C8B16\",\"name\":\"Test 291124 3\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"C2076230-C6C3-41D7-BEF9-004753398751\",\"name\":\"Test 291124 4\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"95642C9C-51AD-41D6-939E-26A04244FCFE\",\"name\":\"testlevel05test001\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"F45D75ED-4982-43EA-AAD9-B0FB5F53EE87\",\"name\":\"testlevel05test0010\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"E75E2594-083F-4DBE-B354-A9AC30F98649\",\"name\":\"testlevel05test002\",\"level\":4.000000000000000e+000,\"avgPPTScore\":1.000000000000000e+000,\"avgPeopleScore\":1.000000000000000e+000,\"avgProcessScore\":1.000000000000000e+000,\"avgTechnologyScore\":1.000000000000000e+000,\"rawChangeIntensity\":1.000000000000000e+000},{\"id\":\"BE17E8A8-15A1-4A96-A629-BEC40CC9B225\",\"name\":\"testlevel0674\",\"level\":4.000000000000000e+000,\"avgPPTScore\":2.166666666666667e+000,\"avgPeopleScore\":1.250000000000000e+000,\"avgProcessScore\":2.000000000000000e+000,\"avgTechnologyScore\":3.250000000000000e+000,\"rawChangeIntensity\":8.666666666666666e+000}]",
      },
      {
        empInfluenceScoresJSON: "[{\"id\":\"C8173FA9-04B3-4CA3-8B97-B9E0DCED69EE\",\"name\":\"A1\",\"level\":1,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"00878E84-373B-41F8-BC19-060B516FF648\",\"name\":\"Business Process Teams2\",\"level\":1,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+,[11-50],5001+,[1-10],[11-50],5001+,[11-50],[101-500],[51-100],[11-50],[51-100],[11-50],[11-50],[11-50],5001+\",\"absoluteInfluenceScore\":\"1.8\"},{\"id\":\"F9E10DD3-06F8-41A3-9F63-DF64900100C5\",\"name\":\"Executive Leadership\",\"level\":1,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+,[51-100],5001+\",\"absoluteInfluenceScore\":\"2.33333\"},{\"id\":\"E7FA08D8-EDB6-47A5-A995-19F01C10C8AE\",\"name\":\"IT Department\",\"level\":1,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"B831FAFF-C29C-4112-9E85-DFB38AEF60F7\",\"name\":\"Project Management\",\"level\":1,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+,[2001-5000]\",\"absoluteInfluenceScore\":\"2.5\"},{\"id\":\"13D1AAFC-0884-43AA-A22A-1D6995DDDFD7\",\"name\":\"SAP Steering Committee\",\"level\":1,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"A8F0B6B7-C813-4B8C-A15F-79815BA848BF\",\"name\":\"Support and Training\",\"level\":1,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"6D1EFBD5-3F42-442D-8529-940FBE18ABDC\",\"name\":\"B1\",\"level\":2,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"B79D9DEB-C559-43E3-B9DA-22224D11C020\",\"name\":\"Change Lead\",\"level\":2,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+,[2001-5000]\",\"absoluteInfluenceScore\":\"2.5\"},{\"id\":\"09532931-2026-4972-9F25-9A12C94CEA93\",\"name\":\"Corporate Leadership\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+,[51-100],5001+\",\"absoluteInfluenceScore\":\"2.33333\"},{\"id\":\"B2E91C19-0BE6-4509-B094-C6056F7A2D0C\",\"name\":\"Finance Team\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+,5001+,[1-10],5001+,[11-50],[11-50],[51-100],5001+\",\"absoluteInfluenceScore\":\"2.125\"},{\"id\":\"6F27F135-20D8-42C7-872F-53C6C8AC580E\",\"name\":\"Functional Leadership\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"5B1E2D50-446B-4300-87C6-101ABDDCAA88\",\"name\":\"HR Team2\",\"level\":2,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[11-50],5001+,[11-50],[101-500],[11-50],[11-50],[11-50]\",\"absoluteInfluenceScore\":\"1.42857\"},{\"id\":\"D3FAFCDA-0186-4FD3-967F-418E27422FCD\",\"name\":\"IT Leadership\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"2F54EF7E-06DF-4769-8540-A5E3EC10D3AD\",\"name\":\"Operations Team\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"B0BA0CE2-4484-49C3-AE03-D71BEC6B5E1F\",\"name\":\"Project Leadership\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"9E5F8648-D9AF-4E2A-B225-17B6625DAD80\",\"name\":\"Sales and Marketing Team\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+,[51-100]\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"6F9227C6-B51A-4F60-90A2-AF79652D1A11\",\"name\":\"Steering Leadership\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"1FF65387-34BB-4E75-B0BB-1F792B1EEFF3\",\"name\":\"Steering members\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"F167150A-0933-4510-B458-2706E6BD4184\",\"name\":\"Support Team\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"CCCC3673-5749-46BC-B76C-93B0522085E9\",\"name\":\"Training Team\",\"level\":2,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"F57840DE-262F-4B41-B49A-F7431A0C043F\",\"name\":\"Accounting\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+,5001+,[1-10],5001+,[11-50],[11-50],[51-100],5001+\",\"absoluteInfluenceScore\":\"2.125\"},{\"id\":\"212DFC62-514A-4289-9FB3-3C30263CA1E5\",\"name\":\"C1\",\"level\":3,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"12A87C49-0AA3-4B23-928B-21D58D1B4D62\",\"name\":\"Change Management Office\",\"level\":3,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+,[2001-5000]\",\"absoluteInfluenceScore\":\"2.5\"},{\"id\":\"78E8FD89-09CD-4220-9FB6-F0D9FFDAF8BE\",\"name\":\"Chief Executive Officer Office\",\"level\":3,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+,5001+\",\"absoluteInfluenceScore\":\"2.5\"},{\"id\":\"2928D73C-A691-406B-BF6E-A5730AEC3D2C\",\"name\":\"Chief Financial Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+,[51-100]\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"F128CAC8-B450-4EF3-9979-F54A12D0AD22\",\"name\":\"Chief Information Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"E62C9FFE-DB40-4F8C-B7CB-B570BEE84269\",\"name\":\"Chief Information Officee\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"503194C5-0041-4F95-A465-4AA8D49F9C01\",\"name\":\"Chief Operations Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"B0DEDD82-169E-44A5-8669-B5A17A877505\",\"name\":\"Chief Technology Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"3792E842-B3AF-490D-B7B8-0F6F834981FE\",\"name\":\"Database Administrators Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"91AE33B7-F573-44B5-A637-96CFE30F23CD\",\"name\":\"Finance Director office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"3DD0BC85-9332-40DA-8020-49A7C33C068C\",\"name\":\"Finance Executive Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"E45E3D20-139E-4886-BAEF-5D718387611C\",\"name\":\"Financial Analysts pool\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"D548FAEB-AE43-4971-BA8D-8586DE18909B\",\"name\":\"Frontline Employees Board\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"F0688C9C-6FC3-4849-9B40-DF363D5F1F35\",\"name\":\"Helpdesk\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"1750DAFC-F275-4B73-BEF8-3A44155878A0\",\"name\":\"HR Director's Office\",\"level\":3,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+,[101-500]\",\"absoluteInfluenceScore\":\"2.5\"},{\"id\":\"0623CED7-1B31-4455-BCEB-1E886B67A30F\",\"name\":\"HR Managers Pool2\",\"level\":3,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[11-50],5001+,[11-50],[11-50],[11-50],[11-50]\",\"absoluteInfluenceScore\":\"1.16667\"},{\"id\":\"409ECCBF-0A68-4E6E-A826-9615BC579661\",\"name\":\"IT Director's Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"6B3504C6-C15E-4835-A4F9-D84A53695D6F\",\"name\":\"IT Executive Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"B8F49247-8CEB-4710-B53C-EBCB61A203BB\",\"name\":\"Marketing Director Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"78C95BD7-7555-42AB-BFD8-31EE2641DE50\",\"name\":\"Network Administrators office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"61B74DE9-9BB3-4A45-B384-BB0377439C88\",\"name\":\"Operations Director Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"CE5E3930-78BF-46C2-A313-127A573A575F\",\"name\":\"Operations Managers Board\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"72556A02-7D21-48C6-A9D4-2266B5D73240\",\"name\":\"Project Coordinator\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"EC5061B1-09FA-4C76-BB20-215C370F75B9\",\"name\":\"Project Manager Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"01CD324F-66A0-4BA0-A886-54E09DF59D57\",\"name\":\"Project Sponsor Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"E7213FAD-5FC7-492C-9827-AD3776707922\",\"name\":\"Quality Assurance Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"E9785C69-4CF9-4C84-837C-F0BEA52FC7B2\",\"name\":\"Sales Director's Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"98F50650-5C8E-4795-9411-1BE02B37486C\",\"name\":\"Sales Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+,[51-100]\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"F3B90D21-9DA4-40A1-BE55-EB70AA07C0F7\",\"name\":\"Security\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"AF03119F-A511-441F-898C-854B6838A315\",\"name\":\"Steering Committee Chair Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"60254516-3AA0-4493-84D2-33EB85A49885\",\"name\":\"System Administrators Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"8CF29818-6349-4E60-A84F-0CF0C746B823\",\"name\":\"Trainers Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"CA11E4DF-CBA0-4537-9A97-4E6D0F640A96\",\"name\":\"Training Office\",\"level\":3,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"59E108C1-992B-4639-9DB9-8ED19C369904\",\"name\":\"3rd test today 6202024\",\"level\":4,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[11-50]\",\"absoluteInfluenceScore\":\"1\"},{\"id\":\"9455D3B1-2C40-4BD3-9124-0980CBCEC52F\",\"name\":\"Accountants\",\"level\":4,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"53718F84-95D0-4406-BECE-F8DBC38EE698\",\"name\":\"CEO\",\"level\":4,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"21AB0DE3-1C00-41FC-8D7B-20FF0C66252F\",\"name\":\"CFO\",\"level\":4,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"[51-100]\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"EF4A0DE3-5CB6-4DB5-92BD-D99E36F6493D\",\"name\":\"Change team\",\"level\":4,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"[2001-5000]\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"C590D502-0B6D-4FCA-8B76-60B45707B503\",\"name\":\"ES_TEST_21\",\"level\":4,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"[11-50]\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"286463E9-E427-4B20-86DA-698F446EDEBE\",\"name\":\"HR director\",\"level\":4,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"[101-500]\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"name\":\"M\\/MU Leads - S&C - Sustainability?Services\",\"level\":4,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[11-50]\",\"absoluteInfluenceScore\":\"1\"},{\"id\":\"98016CBA-BFE7-4224-9E48-867D02350B51\",\"name\":\"Sales Representative\",\"level\":4,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"[51-100]\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"D26969AA-78F5-47E0-B2CA-1B6A53CBD9C9\",\"name\":\"Test\",\"level\":4,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[1-10]\",\"absoluteInfluenceScore\":\"1\"},{\"id\":\"E0336785-D4E1-44B7-81F0-9BFCD8B052D4\",\"name\":\"Test 112924\",\"level\":4,\"influenceScore\":\"2\",\"estimateNoOfEmployees\":\"[51-100]\",\"absoluteInfluenceScore\":\"2\"},{\"id\":\"C325AC3A-E09A-40C4-9742-29ADA5EB2D24\",\"name\":\"Test 291124 2nd\",\"level\":4,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"7F848E88-1226-40D5-84CB-C26EC15C8B16\",\"name\":\"Test 291124 3\",\"level\":4,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"C2076230-C6C3-41D7-BEF9-004753398751\",\"name\":\"Test 291124 4\",\"level\":4,\"influenceScore\":\"3\",\"estimateNoOfEmployees\":\"5001+\",\"absoluteInfluenceScore\":\"3\"},{\"id\":\"95642C9C-51AD-41D6-939E-26A04244FCFE\",\"name\":\"testlevel05test001\",\"level\":4,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[11-50]\",\"absoluteInfluenceScore\":\"1\"},{\"id\":\"F45D75ED-4982-43EA-AAD9-B0FB5F53EE87\",\"name\":\"testlevel05test0010\",\"level\":4,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[11-50]\",\"absoluteInfluenceScore\":\"1\"},{\"id\":\"E75E2594-083F-4DBE-B354-A9AC30F98649\",\"name\":\"testlevel05test002\",\"level\":4,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[11-50]\",\"absoluteInfluenceScore\":\"1\"},{\"id\":\"BE17E8A8-15A1-4A96-A629-BEC40CC9B225\",\"name\":\"testlevel0674\",\"level\":4,\"influenceScore\":\"1\",\"estimateNoOfEmployees\":\"[11-50]\",\"absoluteInfluenceScore\":\"1\"}]",
      },
      {
        personaJSON: "[{\"stakeholderID\":\"C2076230-C6C3-41D7-BEF9-004753398751\",\"stakeholderGroupName\":\"Test 291124 4\",\"personaGroup\":\"Amiel\",\"personaIds\":\"8A506154-FB06-4FFF-AB1F-71AC4F626E42\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"stakeholderGroupName\":\"M\\/MU Leads - S&C - Sustainability?Services\",\"personaGroup\":\"persona1\",\"personaIds\":\"2A154694-3024-4539-8123-AADF48BF9A45\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"9455D3B1-2C40-4BD3-9124-0980CBCEC52F\",\"stakeholderGroupName\":\"Accountants\",\"personaGroup\":\"Process\",\"personaIds\":\"F0DCF61C-8CE2-4B72-924F-D64CEE19EC57\",\"peopleAvg\":1.330000000000000e+000,\"technologyAvg\":1.180000000000000e+000,\"processAvg\":1.330000000000000e+000},{\"stakeholderID\":\"D26969AA-78F5-47E0-B2CA-1B6A53CBD9C9\",\"stakeholderGroupName\":\"Test\",\"personaGroup\":\"process\",\"personaIds\":\"4BFBB0FA-C123-4DAE-AE20-8B993313233F\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"21AB0DE3-1C00-41FC-8D7B-20FF0C66252F\",\"stakeholderGroupName\":\"CFO\",\"personaGroup\":\"Data Team\",\"personaIds\":\"3E417A2A-1B5F-43FF-B614-DAA5FA8DE05A\",\"peopleAvg\":1.780000000000000e+000,\"technologyAvg\":2.220000000000000e+000,\"processAvg\":2.330000000000000e+000},{\"stakeholderID\":\"95642C9C-51AD-41D6-939E-26A04244FCFE\",\"stakeholderGroupName\":\"testlevel05test001\",\"personaGroup\":\"persona1\",\"personaIds\":\"161F68AC-A919-4E77-BAA4-E6D6AFF99281\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"C325AC3A-E09A-40C4-9742-29ADA5EB2D24\",\"stakeholderGroupName\":\"Test 291124 2nd\",\"personaGroup\":\"Amiel\",\"personaIds\":\"61E3625E-6892-4543-9361-43CDA91820A4\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"C590D502-0B6D-4FCA-8B76-60B45707B503\",\"stakeholderGroupName\":\"ES_TEST_21\",\"personaGroup\":\"persona\",\"personaIds\":\"6C338134-07B3-4CA7-B834-2C9C7C50C506\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"286463E9-E427-4B20-86DA-698F446EDEBE\",\"stakeholderGroupName\":\"HR director\",\"personaGroup\":\"End Users\",\"personaIds\":\"7CF96CB8-D998-482D-BC64-C80BA68EEF84\",\"peopleAvg\":1.670000000000000e+000,\"technologyAvg\":1.670000000000000e+000,\"processAvg\":1.330000000000000e+000},{\"stakeholderID\":\"98016CBA-BFE7-4224-9E48-867D02350B51\",\"stakeholderGroupName\":\"Sales Representative\",\"personaGroup\":\"Data Team\",\"personaIds\":\"58A87057-1F82-446F-922E-F10C3155E53B\",\"peopleAvg\":1.670000000000000e+000,\"technologyAvg\":1.780000000000000e+000,\"processAvg\":1.670000000000000e+000},{\"stakeholderID\":\"59E108C1-992B-4639-9DB9-8ED19C369904\",\"stakeholderGroupName\":\"3rd test today 6202024\",\"personaGroup\":\"test today 6202024\",\"personaIds\":\"9DA2780F-086F-48DD-B1B6-F8EEC830CC69\",\"peopleAvg\":8.200000000000000e-001,\"technologyAvg\":1.390000000000000e+000,\"processAvg\":1.070000000000000e+000},{\"stakeholderID\":\"E0336785-D4E1-44B7-81F0-9BFCD8B052D4\",\"stakeholderGroupName\":\"Test 112924\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"E75E2594-083F-4DBE-B354-A9AC30F98649\",\"stakeholderGroupName\":\"testlevel05test002\",\"personaGroup\":\"persona1\",\"personaIds\":\"BE36D714-B5E4-403B-B7B1-0777E857DB60\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"F45D75ED-4982-43EA-AAD9-B0FB5F53EE87\",\"stakeholderGroupName\":\"testlevel05test0010\",\"personaGroup\":\"persona1\",\"personaIds\":\"F8CAA603-30E6-41B1-B110-4CFB85CB1376\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"BE17E8A8-15A1-4A96-A629-BEC40CC9B225\",\"stakeholderGroupName\":\"testlevel0674\",\"personaGroup\":\"persona1\",\"personaIds\":\"2BB1A9DF-2E6F-492C-AA10-3C1F76E89B53\",\"peopleAvg\":1.250000000000000e+000,\"technologyAvg\":3.250000000000000e+000,\"processAvg\":2.000000000000000e+000},{\"stakeholderID\":\"7F848E88-1226-40D5-84CB-C26EC15C8B16\",\"stakeholderGroupName\":\"Test 291124 3\",\"personaGroup\":\"Amiel\",\"personaIds\":\"96F602E2-D765-4ECE-9D55-BEF2910C1F02\",\"peopleAvg\":1.000000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":1.000000000000000e+000},{\"stakeholderID\":\"EF4A0DE3-5CB6-4DB5-92BD-D99E36F6493D\",\"stakeholderGroupName\":\"Change team\",\"personaGroup\":\"IT Team\",\"personaIds\":\"FA179020-ED5D-4D94-BD76-C33A8CEB63BC\",\"peopleAvg\":1.330000000000000e+000,\"technologyAvg\":1.000000000000000e+000,\"processAvg\":2.000000000000000e+000},{\"stakeholderID\":\"53718F84-95D0-4406-BECE-F8DBC38EE698\",\"stakeholderGroupName\":\"CEO\",\"personaGroup\":\"End Users\",\"personaIds\":\"BA3BAB0A-E49A-4A22-9FB7-FFDE39E60987\",\"peopleAvg\":1.540000000000000e+000,\"technologyAvg\":1.810000000000000e+000,\"processAvg\":1.310000000000000e+000}]",
      },
    ]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getPrioritizationData(
      sequelize,
      "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
      constant.levels.PROJECT,
      filterObj,
      'N',
      mockContext
    );
    expect(result).toHaveProperty('mergedArray')
    // expect(result).toEqual({ id: 'B50F2387-86ED-450B-9E38-09DDAFABA934', name: 'Customer Care' } );

  });

  it("success scenario getNeedAttentionStakeholderForProject - with Data", async () => {
    const mockResult = [[
      {
        "ChangeImpactID": "6FB273DD-5779-4100-8D2E-0928F4A41408",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "Neutral",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 2,
        "Process": 3,
        "Technology": 1,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "67DD1B7B-8216-41D1-8B70-0AC44C8A2FFB",
        "StakeholderID": "21AB0DE3-1C00-41FC-8D7B-20FF0C66252F",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 4,
        "Process": 2,
        "Technology": 5,
        "StakeholderGroupName": "CFO",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "51-100",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "67DD1B7B-8216-41D1-8B70-0AC44C8A2FFB",
        "StakeholderID": "53718F84-95D0-4406-BECE-F8DBC38EE698",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 4,
        "Process": 2,
        "Technology": 5,
        "StakeholderGroupName": "CEO",
        "InfluenceLevel": "High",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "4A668101-8C1D-468A-B1CB-14B5941D6D20",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 2,
        "Process": 4,
        "Technology": 2,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "715A7C1C-248F-4B45-A4A2-16E468ECBB1B",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 5,
        "Process": 5,
        "Technology": 4,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "CDF54386-1FC2-4504-8928-1B8B9656CB2C",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 0,
        "Process": 1,
        "Technology": 2,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "CDF54386-1FC2-4504-8928-1B8B9656CB2C",
        "StakeholderID": "21AB0DE3-1C00-41FC-8D7B-20FF0C66252F",
        "PerceptionOfChange": "Neutral",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 0,
        "Process": 1,
        "Technology": 2,
        "StakeholderGroupName": "CFO",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "51-100",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "40DB75D0-09A8-4FBA-8A7E-1CB3208B7E1A",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "Negative",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 3,
        "Process": 2,
        "Technology": 1,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "334398E2-3278-4E0D-90B4-1FD317331D09",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "Neutral",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 1,
        "Process": 1,
        "Technology": 1,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "41E3257C-9421-4E45-A411-2285C8AF6105",
        "StakeholderID": "7ED0A4F7-E18E-4F59-B0F5-714877793335",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 1,
        "Process": 3,
        "Technology": 3,
        "StakeholderGroupName": "Customer Care",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "51-100",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "41E3257C-9421-4E45-A411-2285C8AF6105",
        "StakeholderID": "98016CBA-BFE7-4224-9E48-867D02350B51",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 1,
        "Process": 3,
        "Technology": 3,
        "StakeholderGroupName": "Sales Representative",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "51-100",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "439EBC67-493A-493A-A3E4-23D5CBDF3BDA",
        "StakeholderID": "53718F84-95D0-4406-BECE-F8DBC38EE698",
        "PerceptionOfChange": "Neutral",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 2,
        "Process": 1,
        "Technology": 1,
        "StakeholderGroupName": "CEO",
        "InfluenceLevel": "High",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      }]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getNeedAttentionStakeholderForProject(
      "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      constant.levels.PROJECT,
      'This Month',
      sequelize,
      mockContext
    );
    expect(result[0]).toHaveProperty('mostImpactedSubCategory')
  });

  it("success scenario getNeedAttentionStakeholderForProject - null Data", async () => {
    const mockResult = [[]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getNeedAttentionStakeholderForProject(
      "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      constant.levels.PROJECT,
      'This Month',
      sequelize,
      mockContext
    );
    expect(result).toEqual(null);
  });

  it("Error scenario with getNeedAttentionStakeholderForProject", async () => {
    const mockError = new Error('Some error occurred');
    sequelize.query.mockRejectedValue(mockError);
    await expect(getNeedAttentionStakeholderForProject("5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      constant.levels.PROJECT,
      'This Month',
      sequelize,
      mockContext)).rejects.toThrow(
        '{funcname:getNeedAttentionStakeholderProject,message:' + stringify(mockError) + '}'
      )
  });

  it('should return processed data with top stakeholders and perception info', async () => {
    const mockStakeholderInput = [
      {
        StakeholderID: 'st1',
        StakeholderGroupName: 'Leadership Team',
        InfluenceLevel: 'High',
        EstimateNoOfEmployees: '1001-5000',
        Involvement: 'High',
        People: 3,
        Process: 4,
        Technology: 2,
        EmployeeExperience: 1,
        Leadership: 2,
        CultureBehaviorChange: 3,
        LearningSkilling: 2,
        IDE: 1,
        OpModel: 2,
        ProcessProcedures: 2,
        OrgDesign: 1,
        RolesResponsibilities: 2,
        WorkingWays: 2,
        Governance: 2,
        Sustainability: 2,
        DataAnalytics: 3,
        InsightsReporting: 1,
        Security: 1,
        SystemPlatform: 2,
        ToolsTemplate: 2
      }
    ];

    const mockPerceptionData = [
      {
        id: 'st1',
        perception_of_change: 'Positive',
        ciCount: 5,
        commCount: 3
      }
    ];

    sequelize.query
      .mockResolvedValueOnce([mockStakeholderInput]) // usp_getinsightstakeholders
      .mockResolvedValueOnce([mockPerceptionData]); // usp_get_perception_l4

    const result = await getNeedAttentionStakeholderForProject(
      'project-123',
      constant.levels.PROJECT,
      'This Month',
      sequelize,
      mockContext
    );

    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toHaveProperty('mostImpactedSubCategory');
    expect(result[0]).toHaveProperty('perception', 'Positive');
    expect(result[0]).toHaveProperty('totalCi', 5);
    expect(result[0]).toHaveProperty('totalComm', 3);
  });


  it('should reset perception fields if perception data is empty', async () => {
    const mockStakeholderInput = [
      {
        StakeholderID: 'st1',
        StakeholderGroupName: 'Leadership Team',
        InfluenceLevel: 'High',
        EstimateNoOfEmployees: '1001-5000',
        Involvement: 'High',
        People: 3,
        Process: 4,
        Technology: 2,
        EmployeeExperience: 1,
        Leadership: 2,
        CultureBehaviorChange: 3,
        LearningSkilling: 2,
        IDE: 1,
        OpModel: 2,
        ProcessProcedures: 2,
        OrgDesign: 1,
        RolesResponsibilities: 2,
        WorkingWays: 2,
        Governance: 2,
        Sustainability: 2,
        DataAnalytics: 3,
        InsightsReporting: 1,
        Security: 1,
        SystemPlatform: 2,
        ToolsTemplate: 2
      }
    ];

    sequelize.query
      .mockResolvedValueOnce([mockStakeholderInput]) // usp_getinsightstakeholders
      .mockResolvedValueOnce([[]]); // no perception data

    const result = await getNeedAttentionStakeholderForProject(
      'project-123',
      constant.levels.PROJECT,
      'This Month',
      sequelize,
      mockContext
    );

    expect(result[0].perception).toBeNull();
    expect(result[0].totalCi).toBe(0);
    expect(result[0].totalComm).toBe(0);
    expect(result[0]).not.toHaveProperty('rawChangeIntensity');
    expect(result[0]).not.toHaveProperty('priorityScore');
  });


  it("success scenario getImpactedStakeholderV4 - with Data", async () => {
    const mockResult = [[
      {
        "ChangeImpactID": "6FB273DD-5779-4100-8D2E-0928F4A41408",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "Neutral",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 2,
        "Process": 3,
        "Technology": 1,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "67DD1B7B-8216-41D1-8B70-0AC44C8A2FFB",
        "StakeholderID": "21AB0DE3-1C00-41FC-8D7B-20FF0C66252F",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 4,
        "Process": 2,
        "Technology": 5,
        "StakeholderGroupName": "CFO",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "51-100",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "67DD1B7B-8216-41D1-8B70-0AC44C8A2FFB",
        "StakeholderID": "53718F84-95D0-4406-BECE-F8DBC38EE698",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 4,
        "Process": 2,
        "Technology": 5,
        "StakeholderGroupName": "CEO",
        "InfluenceLevel": "High",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "4A668101-8C1D-468A-B1CB-14B5941D6D20",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 2,
        "Process": 4,
        "Technology": 2,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "715A7C1C-248F-4B45-A4A2-16E468ECBB1B",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 5,
        "Process": 5,
        "Technology": 4,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "CDF54386-1FC2-4504-8928-1B8B9656CB2C",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 0,
        "Process": 1,
        "Technology": 2,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "CDF54386-1FC2-4504-8928-1B8B9656CB2C",
        "StakeholderID": "21AB0DE3-1C00-41FC-8D7B-20FF0C66252F",
        "PerceptionOfChange": "Neutral",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 0,
        "Process": 1,
        "Technology": 2,
        "StakeholderGroupName": "CFO",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "51-100",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "40DB75D0-09A8-4FBA-8A7E-1CB3208B7E1A",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "Negative",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 3,
        "Process": 2,
        "Technology": 1,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "334398E2-3278-4E0D-90B4-1FD317331D09",
        "StakeholderID": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F",
        "PerceptionOfChange": "Neutral",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 1,
        "Process": 1,
        "Technology": 1,
        "StakeholderGroupName": "Accountants",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "41E3257C-9421-4E45-A411-2285C8AF6105",
        "StakeholderID": "7ED0A4F7-E18E-4F59-B0F5-714877793335",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 1,
        "Process": 3,
        "Technology": 3,
        "StakeholderGroupName": "Customer Care",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "51-100",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "41E3257C-9421-4E45-A411-2285C8AF6105",
        "StakeholderID": "98016CBA-BFE7-4224-9E48-867D02350B51",
        "PerceptionOfChange": "TBD",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 1,
        "Process": 3,
        "Technology": 3,
        "StakeholderGroupName": "Sales Representative",
        "InfluenceLevel": "Medium",
        "Involvement": "High",
        "EstimateNoOfEmployees": "51-100",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      },
      {
        "ChangeImpactID": "439EBC67-493A-493A-A3E4-23D5CBDF3BDA",
        "StakeholderID": "53718F84-95D0-4406-BECE-F8DBC38EE698",
        "PerceptionOfChange": "Neutral",
        "ProjectID": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
        "People": 2,
        "Process": 1,
        "Technology": 1,
        "StakeholderGroupName": "CEO",
        "InfluenceLevel": "High",
        "Involvement": "High",
        "EstimateNoOfEmployees": "5001+",
        "EmployeeExperience": 4,
        "Leadership": 3,
        "CultureBehaviorChange": 4,
        "LearningSkilling": 4,
        "IDE": 2,
        "OpModel": 4,
        "ProcessProcedures": 4,
        "OrgDesign": 5,
        "RolesResponsibilities": 4,
        "WorkingWays": 2,
        "Governance": 4,
        "Sustainability": 4,
        "DataAnalytics": 4,
        "InsightsReporting": 4,
        "Security": 4,
        "SystemPlatform": 4,
        "ToolsTemplate": 3
      }]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getImpactedStakeholderV4(
      "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      constant.levels.PROJECT,
      'This Month',
      sequelize,
      mockContext
    );
    // expect(result).toEqual([{ "id": "9455D3B1-2C40-4BD3-9124-0980CBCEC52F", "name": "Accountants", "estimateNoOfEmployees": "5001+", "influence": "Medium", "involvement": "High", "mostImpactedSubCategory": "EmployeeExperience", "impactScore": 5, "impactLevel": "Very high", "perception": "Negative" }, { "id": "53718F84-95D0-4406-BECE-F8DBC38EE698", "name": "CEO", "estimateNoOfEmployees": "5001+", "influence": "High", "involvement": "High", "mostImpactedSubCategory": "EmployeeExperience", "impactScore": 1.21, "impactLevel": "Low", "perception": "Neutral" }, { "id": "21AB0DE3-1C00-41FC-8D7B-20FF0C66252F", "name": "CFO", "estimateNoOfEmployees": "51-100", "influence": "Medium", "involvement": "High", "mostImpactedSubCategory": "EmployeeExperience", "impactScore": 1.06, "impactLevel": "Low", "perception": "Neutral" }, { "id": "7ED0A4F7-E18E-4F59-B0F5-714877793335", "name": "Customer Care", "estimateNoOfEmployees": "51-100", "influence": "Medium", "involvement": "High", "mostImpactedSubCategory": "EmployeeExperience", "impactScore": 0, "impactLevel": "No impact", "perception": "TBD" }, { "id": "98016CBA-BFE7-4224-9E48-867D02350B51", "name": "Sales Representative", "estimateNoOfEmployees": "51-100", "influence": "Medium", "involvement": "High", "mostImpactedSubCategory": "EmployeeExperience", "impactScore": 0, "impactLevel": "No impact", "perception": "TBD" }]);
    expect(result[0]).toHaveProperty('mostImpactedSubCategory')
  });


  it("success scenario getImpactedStakeholderV4 - null Data", async () => {
    const mockResult = [[]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getImpactedStakeholderV4(
      "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      constant.levels.PROJECT,
      'This Month',
      sequelize,
      mockContext
    );
    expect(result).toEqual(null);

  });

  it("Error scenario with getImpactedStakeholderV4", async () => {
    const mockError = new Error('Some error occurred');
    sequelize.query.mockRejectedValue(mockError);
    await expect(getImpactedStakeholderV4("5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      constant.levels.PROJECT,
      'This Month',
      sequelize,
      mockContext)).rejects.toThrow(
        '{funcname:getImpactedStakeholderV4,message:' + stringify(mockError) + '}'
      )
  });

  it("success scenario getImpactedLevel03 - with Data", async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_getinsightLevel03]')) {
        return [[{
          ChangeImpactID: '20EBF322-D939-40D9-8545-1A2B82312B86',
          StakeholderID: 'BDBD2DC4-9AE1-4A28-8F48-3A8249E67087',
          PerceptionOfChange: 'TBD',
          ProjectID: '1A2FDD61-F10F-45D1-B2AD-9416BE3233F8',
          People: 3,
          Process: 0,
          Technology: 3,
          level03Id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
          level03: 'Accounting',
          InfluenceLevel: 'Medium',
          Involvement: 'Medium',
          EstimateNoOfEmployees: '51-100',
          EmployeeExperience: 3,
          Leadership: 3,
          CultureBehaviorChange: 3,
          LearningSkilling: 3,
          IDE: 3,
          OpModel: 0,
          ProcessProcedures: 0,
          OrgDesign: 0,
          RolesResponsibilities: 0,
          WorkingWays: 0,
          Governance: 0,
          Sustainability: 0,
          DataAnalytics: 3,
          InsightsReporting: 3,
          Security: 3,
          SystemPlatform: 3,
          ToolsTemplate: 3
        }]]
      }
      else
        return [
          [{
            id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
            peopleaverage: 1.153846153846154,
            processaverage: 0,
            technologyaverage: 0.6521739130434783,
            commCount: 0,
            ciCount: 8,
            empSize: 1250,
            perception_of_change: 'TBD',
            perceptionScore: null,
            EstimateNoOfEmployees: `5001+`,
          }],
        ]
    })
    const mockResult = [[{
      ChangeImpactID: '20EBF322-D939-40D9-8545-1A2B82312B86',
      StakeholderID: 'BDBD2DC4-9AE1-4A28-8F48-3A8249E67087',
      PerceptionOfChange: 'TBD',
      ProjectID: '1A2FDD61-F10F-45D1-B2AD-9416BE3233F8',
      People: 3,
      Process: 0,
      Technology: 3,
      level03Id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
      level03: 'Accounting',
      InfluenceLevel: 'Medium',
      Involvement: 'Medium',
      EstimateNoOfEmployees: '51-100',
      EmployeeExperience: 3,
      Leadership: 3,
      CultureBehaviorChange: 3,
      LearningSkilling: 3,
      IDE: 3,
      OpModel: 0,
      ProcessProcedures: 0,
      OrgDesign: 0,
      RolesResponsibilities: 0,
      WorkingWays: 0,
      Governance: 0,
      Sustainability: 0,
      DataAnalytics: 3,
      InsightsReporting: 3,
      Security: 3,
      SystemPlatform: 3,
      ToolsTemplate: 3
    }]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getImpactedLevel03(
      "DB8A808B-0B1F-47E7-84E9-2416E58524E7",
      constant.levels.PROGRAM,
      'This Month',
      sequelize,
      mockContext
    );
    expect(result[0]).toHaveProperty('mostImpactedSubCategory')
  });

  it("success scenario getImpactedLevel03 - with valid and invalid mock data", async () => {
    // Mock implementation of sequelize.query to return mock data
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ');

      // Mock response for usp_getinsightLevel03 query
      if (data.includes('[usp_getinsightLevel03]')) {
        return [[
          {
            ChangeImpactID: 'ID-1',
            StakeholderID: 'SHG-1',
            PerceptionOfChange: 'TBD',
            ProjectID: 'PROJ-1',
            People: 3,
            Process: 0,
            Technology: 3,
            level03Id: 'L3-ID-1',
            level03: 'Accounting',
            InfluenceLevel: 'Medium',
            Involvement: 'Medium',
            // Valid estimate range
            EstimateNoOfEmployees: '51-100',
            EmployeeExperience: 3,
            Leadership: 3,
            CultureBehaviorChange: 3,
            LearningSkilling: 3,
            IDE: 3,
            OpModel: 0,
            ProcessProcedures: 0,
            OrgDesign: 0,
            RolesResponsibilities: 0,
            WorkingWays: 0,
            Governance: 0,
            Sustainability: 0,
            DataAnalytics: 3,
            InsightsReporting: 3,
            Security: 3,
            SystemPlatform: 3,
            ToolsTemplate: 3
          },
          {
            ChangeImpactID: 'ID-2',
            StakeholderID: 'SHG-2',
            PerceptionOfChange: 'TBD',
            ProjectID: 'PROJ-1',
            People: 2,
            Process: 1,
            Technology: 2,
            level03Id: 'L3-ID-1',
            level03: 'Accounting',
            InfluenceLevel: 'High',
            Involvement: 'High',
            // Another valid estimate range
            EstimateNoOfEmployees: '101-500',
            EmployeeExperience: 2,
            Leadership: 2,
            CultureBehaviorChange: 2,
            LearningSkilling: 2,
            IDE: 2,
            OpModel: 1,
            ProcessProcedures: 1,
            OrgDesign: 1,
            RolesResponsibilities: 1,
            WorkingWays: 1,
            Governance: 1,
            Sustainability: 1,
            DataAnalytics: 2,
            InsightsReporting: 2,
            Security: 2,
            SystemPlatform: 2,
            ToolsTemplate: 2
          },
          {
            ChangeImpactID: 'ID-3',
            StakeholderID: 'SHG-3',
            PerceptionOfChange: 'TBD',
            ProjectID: 'PROJ-2',
            People: 5,
            Process: 2,
            Technology: 4,
            level03Id: 'L3-ID-2',
            level03: 'HR',
            InfluenceLevel: 'Low',
            Involvement: 'Low',
            // Simulating missing or invalid `EstimateNoOfEmployees` (edge case)
            EstimateNoOfEmployees: 'Invalid-Range', // simulate invalid or empty range
            EmployeeExperience: 1,
            Leadership: 1,
            CultureBehaviorChange: 1,
            LearningSkilling: 1,
            IDE: 1,
            OpModel: 0,
            ProcessProcedures: 0,
            OrgDesign: 0,
            RolesResponsibilities: 0,
            WorkingWays: 0,
            Governance: 0,
            Sustainability: 0,
            DataAnalytics: 1,
            InsightsReporting: 1,
            Security: 1,
            SystemPlatform: 1,
            ToolsTemplate: 1
          }
        ]];
      } else {
        // Return mock data for other cases
        return [[
          {
            id: 'L3-ID-1',
            peopleaverage: 1.5,
            processaverage: 0.5,
            technologyaverage: 2.5,
            commCount: 0,
            ciCount: 8,
            empSize: 1250,
            perception_of_change: 'TBD',
            perceptionScore: null,
            EstimateNoOfEmployees: "300-500",  // Ensure estimate is a valid string that can be split
            totalAvg: 2.0,
            subCategories: {
              "Employee experience": 1,
              Leadership: 1,
              "Culture and behavior": 1,
              "Learning and skilling": 1,
              "Inclusion and diversity": 1,
              "Operating model": 1,
              "Process and procedures": 1,
              "Organizational design": 1,
              "Roles and responsibilities": 1,
              "Ways of working": 1,
              Governance: 1,
              Sustainability: 1,
              "Data and analytics": 1,
              "Insights and reporting": 1,
              Security: 1,
              "Systems and platforms": 1,
              "Tools and templates": 1
            }
          }
        ]];
      }
    });

    // Call the function under test
    const result = await getImpactedLevel03(
      "TEST-ID",
      constant.levels.PROGRAM,
      'This Month',
      sequelize,
      mockContext
    );

    // Validate that the response contains the expected property
    expect(result[0]).toHaveProperty('mostImpactedSubCategory');
    // Add additional assertions if necessary to check specific data logic.
  });

  it("success scenario getImpactedLevel03 - null Data", async () => {
    const mockResult = [[]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getImpactedLevel03(
      "DB8A808B-0B1F-47E7-84E9-2416E58524E7",
      constant.levels.PROGRAM,
      'This Month',
      sequelize,
      mockContext
    );
    expect(result).toEqual(null);

  });

  it("Error scenario with getImpactedLevel03", async () => {
    const mockError = new Error('Some error occurred');
    sequelize.query.mockRejectedValue(mockError);
    await expect(getImpactedLevel03("DB8A808B-0B1F-47E7-84E9-2416E58524E7",
      constant.levels.PROGRAM,
      'This Month',
      sequelize,
      mockContext)).rejects.toThrow(
        '{funcname:getImpactedLevel03,message:' + stringify(mockError) + '}'
      )
  });

  it("success scenario getNeedAttentionStakeholderForProgram - with Data", async () => {
    const mockResult = [[{
      ChangeImpactID: '20EBF322-D939-40D9-8545-1A2B82312B86',
      StakeholderID: 'BDBD2DC4-9AE1-4A28-8F48-3A8249E67087',
      PerceptionOfChange: 'TBD',
      ProjectID: '1A2FDD61-F10F-45D1-B2AD-9416BE3233F8',
      People: 3,
      Process: 0,
      Technology: 3,
      level03Id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
      level03: 'Accounting',
      InfluenceLevel: 'Medium',
      Involvement: 'Medium',
      EstimateNoOfEmployees: '51-100',
      EmployeeExperience: 3,
      Leadership: 3,
      CultureBehaviorChange: 3,
      LearningSkilling: 3,
      IDE: 3,
      OpModel: 0,
      ProcessProcedures: 0,
      OrgDesign: 0,
      RolesResponsibilities: 0,
      WorkingWays: 0,
      Governance: 0,
      Sustainability: 0,
      DataAnalytics: 3,
      InsightsReporting: 3,
      Security: 3,
      SystemPlatform: 3,
      ToolsTemplate: 3
    },
    {
      ChangeImpactID: '20EBF322-D939-40D9-8545-1A2B82312B86',
      StakeholderID: 'BDBD2DC4-9AE1-4A28-8F48-3A8249E67087',
      PerceptionOfChange: 'TBD',
      ProjectID: '1A2FDD61-F10F-45D1-B2AD-9416BE3233F8',
      People: 3,
      Process: 3,
      Technology: 3,
      level03Id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
      level03: 'Accounting',
      InfluenceLevel: 'Medium',
      Involvement: 'Medium',
      EstimateNoOfEmployees: '51-100',
      EmployeeExperience: 3,
      Leadership: 3,
      CultureBehaviorChange: 3,
      LearningSkilling: 3,
      IDE: 3,
      OpModel: 0,
      ProcessProcedures: 0,
      OrgDesign: 0,
      RolesResponsibilities: 0,
      WorkingWays: 0,
      Governance: 0,
      Sustainability: 0,
      DataAnalytics: 3,
      InsightsReporting: 3,
      Security: 3,
      SystemPlatform: 3,
      ToolsTemplate: 3
    },
    {
      ChangeImpactID: '20EBF322-D939-40D9-8545-1A2B82312B86',
      StakeholderID: 'BDBD2DC4-9AE1-4A28-8F48-3A8249E67088',
      PerceptionOfChange: 'TBD',
      ProjectID: '1A2FDD61-F10F-45D1-B2AD-9416BE3233F8',
      People: 3,
      Process: 3,
      Technology: 3,
      level03Id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
      level03: 'Accounting',
      InfluenceLevel: 'Medium',
      Involvement: 'TBD',
      EstimateNoOfEmployees: 'TBD',
      EmployeeExperience: 3,
      Leadership: 3,
      CultureBehaviorChange: 3,
      LearningSkilling: 3,
      IDE: 3,
      OpModel: 0,
      ProcessProcedures: 0,
      OrgDesign: 0,
      RolesResponsibilities: 0,
      WorkingWays: 0,
      Governance: 0,
      Sustainability: 0,
      DataAnalytics: 3,
      InsightsReporting: 3,
      Security: 3,
      SystemPlatform: 3,
      ToolsTemplate: 3
    }, {
      ChangeImpactID: '20EBF322-D939-40D9-8545-1A2B82312B89',
      StakeholderID: 'BDBD2DC4-9AE1-4A28-8F48-3A8249E67088',
      PerceptionOfChange: 'TBD',
      ProjectID: '1A2FDD61-F10F-45D1-B2AD-9416BE3233F8',
      People: 3,
      Process: 3,
      Technology: 3,
      level03Id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
      level03: 'Accounting',
      InfluenceLevel: 'Medium',
      Involvement: 'TBD',
      EstimateNoOfEmployees: '5001+',
      EmployeeExperience: 3,
      Leadership: 3,
      CultureBehaviorChange: 3,
      LearningSkilling: 3,
      IDE: 3,
      OpModel: 0,
      ProcessProcedures: 0,
      OrgDesign: 0,
      RolesResponsibilities: 0,
      WorkingWays: 0,
      Governance: 0,
      Sustainability: 0,
      DataAnalytics: 3,
      InsightsReporting: 3,
      Security: 3,
      SystemPlatform: 3,
      ToolsTemplate: 3
    }, {
      ChangeImpactID: '20EBF322-D939-40D9-8545-1A2B82312B82',
      StakeholderID: 'BDBD2DC4-9AE1-4A28-8F48-3A8249E67090',
      PerceptionOfChange: 'TBD',
      ProjectID: '1A2FDD61-F10F-45D1-B2AD-9416BE3233F8',
      People: 3,
      Process: 3,
      Technology: 3,
      level03Id: 'F57840DE-262F-4B41-B49A-F7431A0C043F',
      level03: 'Accounting',
      InfluenceLevel: 'Medium',
      Involvement: 'Low',
      EstimateNoOfEmployees: '0',
      EmployeeExperience: 3,
      Leadership: 3,
      CultureBehaviorChange: 3,
      LearningSkilling: 3,
      IDE: 3,
      OpModel: 0,
      ProcessProcedures: 0,
      OrgDesign: 0,
      RolesResponsibilities: 0,
      WorkingWays: 0,
      Governance: 0,
      Sustainability: 0,
      DataAnalytics: 3,
      InsightsReporting: 3,
      Security: 3,
      SystemPlatform: 3,
      ToolsTemplate: 3
    }]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getNeedAttentionStakeholderForProgram(
      "DB8A808B-0B1F-47E7-84E9-2416E58524E7",
      constant.levels.PROGRAM,
      'This Month',
      sequelize,
      mockContext
    );
    expect(result[0]).toHaveProperty('mostImpactedSubCategory')
  });

  it("success scenario getNeedAttentionStakeholderForProgram - with Data and getTop5Level03", async () => {
    const mockResult = [[
      {
        ChangeImpactID: '1',
        StakeholderID: 'S1',
        level03Id: 'L1',
        level03: 'Zebra', // name comes last alphabetically
        People: 3, Process: 3, Technology: 3,
        InfluenceLevel: 'High', Involvement: 'High',
        EstimateNoOfEmployees: '5001+', // midpoint = 300
        EmployeeExperience: 1, Leadership: 1, CultureBehaviorChange: 1,
        LearningSkilling: 1, IDE: 1, OpModel: 1, ProcessProcedures: 1,
        OrgDesign: 1, RolesResponsibilities: 1, WorkingWays: 1, Governance: 1,
        Sustainability: 1, DataAnalytics: 1, InsightsReporting: 1, Security: 1,
        SystemPlatform: 1, ToolsTemplate: 1
      },
      {
        ChangeImpactID: '2',
        StakeholderID: 'S2',
        level03Id: 'L2',
        level03: 'Alpha', // should come before Zebra if all else is equal
        People: 3, Process: 3, Technology: 3,
        InfluenceLevel: 'High', Involvement: 'High',
        EstimateNoOfEmployees: '101-500', // same totalEmployees as Zebra
        EmployeeExperience: 1, Leadership: 1, CultureBehaviorChange: 1,
        LearningSkilling: 1, IDE: 1, OpModel: 1, ProcessProcedures: 1,
        OrgDesign: 1, RolesResponsibilities: 1, WorkingWays: 1, Governance: 1,
        Sustainability: 1, DataAnalytics: 1, InsightsReporting: 1, Security: 1,
        SystemPlatform: 1, ToolsTemplate: 1
      },
      {
        ChangeImpactID: '3',
        StakeholderID: 'S3',
        level03Id: 'L3',
        level03: 'Bravo',
        People: 3, Process: 3, Technology: 3,
        InfluenceLevel: 'High', Involvement: 'High',
        EstimateNoOfEmployees: '501-1000', // midpoint = 750
        EmployeeExperience: 1, Leadership: 1, CultureBehaviorChange: 1,
        LearningSkilling: 1, IDE: 1, OpModel: 1, ProcessProcedures: 1,
        OrgDesign: 1, RolesResponsibilities: 1, WorkingWays: 1, Governance: 1,
        Sustainability: 1, DataAnalytics: 1, InsightsReporting: 1, Security: 1,
        SystemPlatform: 1, ToolsTemplate: 1
      },
      {
        ChangeImpactID: '4',
        StakeholderID: 'S4',
        level03Id: 'L4',
        level03: 'Charlie',
        People: 2, Process: 2, Technology: 2,
        InfluenceLevel: 'Medium', Involvement: 'Medium',
        EstimateNoOfEmployees: '11-50',
        EmployeeExperience: 1, Leadership: 1, CultureBehaviorChange: 1,
        LearningSkilling: 1, IDE: 1, OpModel: 1, ProcessProcedures: 1,
        OrgDesign: 1, RolesResponsibilities: 1, WorkingWays: 1, Governance: 1,
        Sustainability: 1, DataAnalytics: 1, InsightsReporting: 1, Security: 1,
        SystemPlatform: 1, ToolsTemplate: 1
      },
      {
        ChangeImpactID: '5',
        StakeholderID: 'S5',
        level03Id: 'L5',
        level03: 'Delta',
        People: 2, Process: 2, Technology: 2,
        InfluenceLevel: 'Medium', Involvement: 'TBD',
        EstimateNoOfEmployees: '11-50',
        EmployeeExperience: 1, Leadership: 1, CultureBehaviorChange: 1,
        LearningSkilling: 1, IDE: 1, OpModel: 1, ProcessProcedures: 1,
        OrgDesign: 1, RolesResponsibilities: 1, WorkingWays: 1, Governance: 1,
        Sustainability: 1, DataAnalytics: 1, InsightsReporting: 1, Security: 1,
        SystemPlatform: 1, ToolsTemplate: 1
      },
      {
        ChangeImpactID: '6',
        StakeholderID: 'S6',
        level03Id: 'L6',
        level03: 'Omega',
        People: 3, Process: 3, Technology: 3,
        InfluenceLevel: 'High', Involvement: 'High',
        EstimateNoOfEmployees: '5001+',
        EmployeeExperience: 1, Leadership: 1, CultureBehaviorChange: 1,
        LearningSkilling: 1, IDE: 1, OpModel: 1, ProcessProcedures: 1,
        OrgDesign: 1, RolesResponsibilities: 1, WorkingWays: 1, Governance: 1,
        Sustainability: 1, DataAnalytics: 1, InsightsReporting: 1, Security: 1,
        SystemPlatform: 1, ToolsTemplate: 1
      }
    ]];

    sequelize
      .query.mockResolvedValueOnce(mockResult)
      .mockResolvedValueOnce([[  // For usp_get_perception
        {
          id: 'L1', // Must match level03Id
          perception_of_change: 'Positive',
          ciCount: 3,
          commCount: 2
        }
      ]]);
    const result = await getNeedAttentionStakeholderForProgram(
      "DB8A808B-0B1F-47E7-84E9-2416E58524E7",
      constant.levels.PROGRAM,
      'This Month',
      sequelize,
      mockContext
    );

    expect(result).toBeInstanceOf(Array);
  });

  it("success scenario getNeedAttentionStakeholderForProgram - null Data", async () => {
    const mockResult = [[]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getNeedAttentionStakeholderForProgram(
      "DB8A808B-0B1F-47E7-84E9-2416E58524E7",
      constant.levels.PROGRAM,
      'This Month',
      sequelize,
      mockContext
    );
    expect(result).toEqual(null);

  });

  it("Error scenario with getNeedAttentionStakeholderForProgram", async () => {
    const mockError = new Error('Some error occurred');
    sequelize.query.mockRejectedValue(mockError);
    await expect(getNeedAttentionStakeholderForProgram("DB8A808B-0B1F-47E7-84E9-2416E58524E7",
      constant.levels.PROGRAM,
      'This Month',
      sequelize,
      mockContext)).rejects.toThrow(
        '{funcname:getNeedAttentionStakeholderForProgram,message:' + stringify(mockError) + '}'
      )
  });
  
});
