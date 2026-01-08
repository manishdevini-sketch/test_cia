jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
const {API_ROLES} = require('@cp/common');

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

const {
    getChangeImpactCategoryPerStakeholder,
} = require("../../controller/ChangeImpactController");

const mockContext = {
  roles: [API_ROLES.EnterpriseAdminEditor],
  userInfoUId: 'myTestUserId'
};

describe("getChangeImpactCategoryPerStakeholder", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockedResult =[
    [
      {
        change_impact_id: "0CEC9077-F8B5-468F-9043-091563814EE0",
        stakeholder_id: "9F335D9D-3133-4A32-99BA-4EF076A50194",
        stakeholder_group_name: "Market CEO",
        people: 3,
        technology: 3,
        process: 0,
        title: "CI0008",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 2,
        category: "Low",
      },
      {
        change_impact_id: "569774B5-6831-4332-9521-2F543A426756",
        stakeholder_id: "72FD4687-BCFF-43CD-8B61-4EEE3285E30C",
        stakeholder_group_name: "People Program & Operations",
        people: 4,
        technology: 3,
        process: 5,
        title: "CI00012",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 4,
        category: "High",
      },
      {
        change_impact_id: "3F636ED9-422E-4C1B-9AC2-329D73654741",
        stakeholder_id: "9F335D9D-3133-4A32-99BA-4EF076A50194",
        stakeholder_group_name: "Market CEO",
        people: 3,
        technology: 5,
        process: 2,
        title: "CI0007",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 3.333333,
        category: "High",
      },
      {
        change_impact_id: "90E728C7-0648-4271-9A62-531C356C0B9A",
        stakeholder_id: "9F335D9D-3133-4A32-99BA-4EF076A50194",
        stakeholder_group_name: "Market CEO",
        people: 1,
        technology: 3,
        process: 2,
        title: "CI0001",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 2,
        category: "Low",
      },
      {
        change_impact_id: "86588CD2-8F57-4535-BD4E-572C0C311B19",
        stakeholder_id: "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF",
        stakeholder_group_name: "Ecosystem Partners",
        people: 0,
        technology: 2,
        process: 0,
        title: "CI0003",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 0.666666,
        category: "VeryLow",
      },
      {
        change_impact_id: "C99D575A-6D9B-47EA-927A-B45D62B1F4B3",
        stakeholder_id: "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF",
        stakeholder_group_name: "Ecosystem Partners",
        people: 1,
        technology: 5,
        process: 0,
        title: "CI0006",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 2,
        category: "Low",
      },
      {
        change_impact_id: "CA79BB88-A886-4696-8BDA-E086CD9CD327",
        stakeholder_id: "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF",
        stakeholder_group_name: "Ecosystem Partners",
        people: 2,
        technology: 4,
        process: 5,
        title: "CI00010",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 3.666666,
        category: "High",
      },
      {
        change_impact_id: "0C787A98-D808-4737-B6E4-E38CC347CF20",
        stakeholder_id: "72FD4687-BCFF-43CD-8B61-4EEE3285E30C",
        stakeholder_group_name: "People Program & Operations",
        people: 4,
        technology: 2,
        process: 5,
        title: "CI0005",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 3.666666,
        category: "High",
      },
      {
        change_impact_id: "27C4DEA5-B11C-432A-B553-F10A422E881C",
        stakeholder_id: "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF",
        stakeholder_group_name: "Ecosystem Partners",
        people: 5,
        technology: 2,
        process: 3,
        title: "CI0009",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 3.333333,
        category: "High",
      },
      {
        change_impact_id: "B985868F-9861-4ED5-8B72-F25CC3813164",
        stakeholder_id: "9F335D9D-3133-4A32-99BA-4EF076A50194",
        stakeholder_group_name: "Market CEO",
        people: 4,
        technology: 4,
        process: 5,
        title: "CI0002",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 4.333333,
        category: "VeryHigh",
      },
      {
        change_impact_id: "FC5AA9EB-97ED-404D-B14E-F4FE74074998",
        stakeholder_id: "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF",
        stakeholder_group_name: "Ecosystem Partners",
        people: 2,
        technology: 0,
        process: 4,
        title: "CI00011",
        project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        average: 2,
        category: "Low",
      },
    ],
  ]

  const mockedResultWithZeroValues = [[
    {
      change_impact_id: "0CEC9077-F8B5-468F-9043-091563814EE0",
      stakeholder_id: "9F335D9D-3133-4A32-99BA-4EF076A50194",
      stakeholder_group_name: "Market CEO",
      people: 0,
      technology: 0,
      process: 0,
      title: "CI0008",
      project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      average: 2,
      category: "Low",
    },
    {
      change_impact_id: "569774B5-6831-4332-9521-2F543A426756",
      stakeholder_id: "72FD4687-BCFF-43CD-8B61-4EEE3285E30C",
      stakeholder_group_name: "People Program & Operations",
      people: 0,
      technology: 0,
      process: 0,
      title: "CI00012",
      project_id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      average: 4,
      category: "High",
    },
  ]
]


  it("success scenario with level PROGRAM", async () => {
   
    sequelize.query.mockResolvedValue(mockedResult);
    const result =  await getChangeImpactCategoryPerStakeholder("91455f40-9b26-4705-a189-0218e6051730", "PROGRAM", mockContext);
    expect(result).toHaveProperty('Ecosystem Partners');
  });

  it("success scenario with level PROJECT", async () => {
    sequelize.query.mockResolvedValue(mockedResult);
    const result =  await getChangeImpactCategoryPerStakeholder("91455f40-9b26-4705-a189-0218e6051730", "PROJECT", mockContext);
    expect(result).toHaveProperty("Market CEO");
    expect(result['Market CEO'].People).toEqual(4);
    expect(result['Market CEO'].Technology).toEqual(4);
    expect(result['Market CEO'].Process).toEqual(4);
  });

  it("success scenario with level PROJECT with zero values", async () => {
    sequelize.query.mockResolvedValue(mockedResultWithZeroValues);
    const result =  await getChangeImpactCategoryPerStakeholder("91455f40-9b26-4705-a189-0218e6051730", "PROJECT", mockContext);
    expect(result).toHaveProperty("Market CEO");
    expect(result['Market CEO'].People).toEqual(1);
  });

  it("No data for given PROGRAM Id", async () => {
    sequelize.query.mockResolvedValue([[]]);
    const result =  await getChangeImpactCategoryPerStakeholder("91455f40-9b26-4705-a189-0218e6051730", "PROGRAM", mockContext);
    expect(result).toEqual({});
  });

  it("No data for given PROJECT Id", async () => {
    sequelize.query.mockResolvedValue([[]]);
    const result =  await getChangeImpactCategoryPerStakeholder("91455f40-9b26-4705-a189-0218e6051730", "PROJECT", mockContext);
    expect(result).toEqual({});
  });

  it("Catch Block error handling", async () => {
    sequelize.query.mockResolvedValue(()=>{
        throw new Error
    });
    await expect(
        getChangeImpactCategoryPerStakeholder("PROJECT","BFB0E522-BDD3-4264-B9B5-0E031D43A31B", mockContext)
    ).rejects.toThrow(Error);
  });
});
