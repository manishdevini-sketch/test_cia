const { ForbiddenError } = require("@cp/common/src/errors");
const sequelize = require("../../config/mockSequelize");
const { executeQuery, getRequest } = require("../../config/mssqldatabase");
const {
    getChangeImpactDetails,getChangeImpactDetailsV2,getChangeImpactDetailsV3,getChangeImpactDetailsV4
} = require("../../controller/ChangeImpactDetailsController");
const {  CustomError, convertToNewLine  } = require("@cp/common")

jest.mock('@cp/common', () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    convertToNewLine: jest.fn(),
  };
});

jest.mock("../../config/mssqldatabase", () => {
  return {
    executeQuery: jest.fn(),
    getRequest: jest.fn(),
  };
});

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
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

describe("getChangeImpactDetails", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it("success scenario with data", async () => {
      const mockCiResult = [
        [
        {
          id: '1EA88D3B-5504-41F8-8C92-017A4EE23DE3',
          changeimpactId: 'CI-0352',
          title: 'Financial Modeling',
          startDate: '05-16-2024',
          summary: 'Introduce new platforms for financial modeling activities',
          creator: null,
          currentState: 'Financial modeling is manual and ill-organized',
          futureState: 'Expense management is automated and well-organized',
          owner: 'IT Lead',
          riskLevel: 'Low',
          riskLikelihood: 'High',
          projectDependenciesIds: null,
          endDate: '',
          degreeOfImpactPeople: 'High',
          degreeOfImpactProcess: 'Very Low',
          degreeOfImpactTechnology: 'Low'
        },
        {
          level04: '[{"id":"ECC1E84B-470E-49E8-BDEA-8A838137860F","perceptionOfChange":"TBD","personaIds":["4A206C7F-622A-48AE-9EB3-A86CCD5CC0E0"]}]'
        },
        { workstreamIds: '["0C97D34E-2EE6-4CB2-B227-498C05A9FE2E"]' },
        { location1Ids: '["75A72060-7AD1-43F7-837A-6611EA58A8F8"]' },
        { location2Ids: '["0555757E-72D2-41A0-AB3A-727F127B0884"]' },
        { location3Ids: '["4E18DEC9-7F6A-42A9-B794-B9AA7CA1784A"]' },
        {
          businessProcessLevel1Ids: '["CBFDD8CA-837D-495E-8E6C-F68B0F302034"]'
        },
        {
          businessProcessLevel2Ids: '["225EB685-6848-4F7C-8C64-CCAA22A7AD16"]'
        },
        {
          businessProcessLevel3Ids: '["75E96671-38CF-4178-8869-678F5D811C04"]'
        },
        { notes: '{"notesDescription":"","modifiedBy":"AnithaAlice Alexmartin","ModifiedOn":"04-01-2024"}' }
      ]
    ];
  
      sequelize.query.mockResolvedValue(mockCiResult);
  
      const result = await getChangeImpactDetails(
        "1EA88D3B-5504-41F8-8C92-017A4EE23DE3"
      );
      expect(convertToNewLine).toHaveBeenCalledWith(mockCiResult[0][0].summary);
      expect(result).toHaveProperty("title");
      expect(result).toHaveProperty("id");
    });
  
    it("success scenario without data", async () => {
      const mockCiResult = [
        [
          {
            id: '1266BA53-F9A1-4244-AB44-B1E7A428664D',
            changeImpactId: 'CI-0418',
            title: 'sampleCI01-May03-1',
            startDate: '09-20-2024',
            summary: 'Employees should be responsible for their careers',
            creator: 'Ajay Ghanshala',
            currentState: 'Roles are primarily performed in high cost locations.',
            futureState: 'Recruit and develop Senior GSL Lawyers in the GLN to support GSL Team',
            owner: 'Ajay',
            riskLevel: 'High',
            riskLikelihood: 'Low',
            projectDependenciesIds: null,
            endDate: '09-21-2024',
            degreeOfImpactPeople: 'High',
            degreeOfImpactProcess: 'High',
            degreeOfImpactTechnology: 'Medium'
          },
          {
            level04: '[{"id":"D22C5110-198C-4B53-B700-94507DD5F401","perceptionOfChange":"Neutral","personaIds":["A74724F2-2907-4A4C-801D-299A72C91020","443E4FCC-4989-4F6E-B73E-C976F61789C4"]}]'
          },
          { workstreamIds: null},
          { location1Ids: '["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"]' },
          { location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' },
          { location3Ids: '["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]' },
          {
            businessProcessLevel1Ids: null
          },
          {
            businessProcessLevel2Ids: null
          },
          {
            businessProcessLevel3Ids: null
          },
          { notes: null }
        ]
      ];
  
      sequelize.query.mockResolvedValue(mockCiResult);
  
      const result = await getChangeImpactDetails(
        "1266BA53-F9A1-4244-AB44-B1E7A428664D"
      );
      expect(result.businessProcessLevel1Ids).toEqual(null);
     
    });

   
    it('Checking ID Presence - Returns null', () => {
      const results = [[{ id: null }]];

      expect(results[0][0].id).toBeNull();
    });

    it("Inactive record - forbidden Error",async ()=>{
      const mockCiResult = [[]]
      sequelize.query.mockResolvedValue(mockCiResult);
      await expect(getChangeImpactDetails("1EA88D3B-5504-41F8-8C92-017A4EE23DE3")).rejects.toThrow(ForbiddenError)

    })

    it("null scenario", async () => {
      const mockCiResult = [
        [
        {
          id: null}
      ]
    ];
  
      sequelize.query.mockResolvedValue(mockCiResult);
  
      const result = await getChangeImpactDetails(
        "1EA88D3B-5504-41F8-8C92-017A4EE23DE3"
      );
      expect(result).toBeNull();
    });

    it("Error scenario- sp failed, custom error", async () => {
      
      sequelize.query.mockResolvedValue([
        [
          { "error": "[{\"status\":403, \"message\":\"Forbidden\"}]",
          }
        ]
      ]);
      await expect(getChangeImpactDetails("1EA88D3B-5504-41F8-8C92-017A4EE23DE3","B8A89AC7-BDFC-4205-B55B-5CF31B94A38D")).rejects.toThrow(CustomError)
    });
  

   });

describe("getChangeImpactDetailsV2", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario with data", async () => {
    const mockCiResult = [
      [
        {
          id: '1EA88D3B-5504-41F8-8C92-017A4EE23DE3',
          changeimpactId: 'CI-0352',
          title: 'Financial Modeling',
          startDate: '05-16-2024',
          summary: 'Introduce new platforms for financial modeling activities',
          creator: null,
          currentState: 'Financial modeling is manual and ill-organized',
          futureState: 'Expense management is automated and well-organized',
          owner: 'Ajay;onkar',
          riskLevel: 'Low',
          riskLikelihood: 'High',
          projectDependenciesIds: null,
          endDate: '',
          degreeOfImpactPeople: 'High',
          degreeOfImpactProcess: 'Very Low',
          degreeOfImpactTechnology: 'Low'
        },
        {
          level04: '[{"id":"ECC1E84B-470E-49E8-BDEA-8A838137860F","perceptionOfChange":"TBD","personaIds":["4A206C7F-622A-48AE-9EB3-A86CCD5CC0E0"]}]'
        },
        { workstreamIds: '["0C97D34E-2EE6-4CB2-B227-498C05A9FE2E"]' },
        { location1Ids: '["75A72060-7AD1-43F7-837A-6611EA58A8F8"]' },
        { location2Ids: '["0555757E-72D2-41A0-AB3A-727F127B0884"]' },
        { location3Ids: '["4E18DEC9-7F6A-42A9-B794-B9AA7CA1784A"]' },
        {
          businessProcessLevel1Ids: '["CBFDD8CA-837D-495E-8E6C-F68B0F302034"]'
        },
        {
          businessProcessLevel2Ids: '["225EB685-6848-4F7C-8C64-CCAA22A7AD16"]'
        },
        {
          businessProcessLevel3Ids: '["75E96671-38CF-4178-8869-678F5D811C04"]'
        },
        { notes: '{"notesDescription":"","modifiedBy":"AnithaAlice Alexmartin","ModifiedOn":"04-01-2024"}' }
      ]
    ];

    sequelize.query.mockResolvedValue(mockCiResult);

    const result = await getChangeImpactDetailsV2(
      "1EA88D3B-5504-41F8-8C92-017A4EE23DE3"
    );
    expect(convertToNewLine).toHaveBeenCalledWith(mockCiResult[0][0].summary);
    expect(result).toHaveProperty("title");
    expect(result).toHaveProperty("id");
  });

  it("success scenario without data", async () => {
    const mockCiResult = [
      [
        {
          id: '1266BA53-F9A1-4244-AB44-B1E7A428664D',
          changeImpactId: 'CI-0418',
          title: 'sampleCI01-May03-1',
          startDate: '09-20-2024',
          summary: 'Employees should be responsible for their careers',
          creator: 'Ajay Ghanshala',
          currentState: 'Roles are primarily performed in high cost locations.',
          futureState: 'Recruit and develop Senior GSL Lawyers in the GLN to support GSL Team',
          owner: 'Ajay;onkar',
          riskLevel: 'High',
          riskLikelihood: 'Low',
          projectDependenciesIds: null,
          endDate: '09-21-2024',
          degreeOfImpactPeople: 'High',
          degreeOfImpactProcess: 'High',
          degreeOfImpactTechnology: 'Medium'
        },
        {
          level04: '[{"id":"D22C5110-198C-4B53-B700-94507DD5F401","perceptionOfChange":"Neutral","personaIds":["A74724F2-2907-4A4C-801D-299A72C91020","443E4FCC-4989-4F6E-B73E-C976F61789C4"]}]'
        },
        { workstreamIds: null },
        { location1Ids: '["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"]' },
        { location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' },
        { location3Ids: '["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]' },
        {
          businessProcessLevel1Ids: null
        },
        {
          businessProcessLevel2Ids: null
        },
        {
          businessProcessLevel3Ids: null
        },
        { notes: null }
      ]
    ];

    sequelize.query.mockResolvedValue(mockCiResult);

    const result = await getChangeImpactDetailsV2(
      "1266BA53-F9A1-4244-AB44-B1E7A428664D"
    );
    expect(result.businessProcessLevel1Ids).toEqual(null);

  });


  it('Checking ID Presence - Returns null', () => {
    const results = [[{ id: null }]];

    expect(results[0][0].id).toBeNull();
  });

  it("Inactive record - forbidden Error", async () => {
    const mockCiResult = [[]]
    sequelize.query.mockResolvedValue(mockCiResult);
    await expect(getChangeImpactDetailsV2("1EA88D3B-5504-41F8-8C92-017A4EE23DE3")).rejects.toThrow(ForbiddenError)

  })

  it("null scenario", async () => {
    const mockCiResult = [
      [
        {
          id: null
        }
      ]
    ];

    sequelize.query.mockResolvedValue(mockCiResult);

    const result = await getChangeImpactDetailsV2(
      "1EA88D3B-5504-41F8-8C92-017A4EE23DE3"
    );
    expect(result).toBeNull();
  });

  it("Error scenario- sp failed, custom error", async () => {

    sequelize.query.mockResolvedValue([
      [
        {
          "error": "[{\"status\":403, \"message\":\"Forbidden\"}]",
        }
      ]
    ]);
    await expect(getChangeImpactDetailsV2("1EA88D3B-5504-41F8-8C92-017A4EE23DE3", "B8A89AC7-BDFC-4205-B55B-5CF31B94A38D")).rejects.toThrow(CustomError)
  });


});

describe("getChangeImpactDetailsV3", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario with data", async () => {
    const mockCiResult = [
      [
        {
          id: '1EA88D3B-5504-41F8-8C92-017A4EE23DE3',
          changeimpactId: 'CI-0352',
          title: 'Financial Modeling',
          startDate: '05-16-2024',
          summary: 'Introduce new platforms for financial modeling activities',
          creator: null,
          currentState: 'Financial modeling is manual and ill-organized',
          futureState: 'Expense management is automated and well-organized',
          owner: 'Ajay;onkar',
          riskLevel: 'Low',
          riskLikelihood: 'High',
          projectDependenciesIds: null,
          endDate: '',
          degreeOfImpactPeople: 'High',
          degreeOfImpactProcess: 'Very Low',
          degreeOfImpactTechnology: 'Low'
        }
      ],
      [        {
        level04: '[{"id":"ECC1E84B-470E-49E8-BDEA-8A838137860F","perceptionOfChange":"TBD","personaIds":["4A206C7F-622A-48AE-9EB3-A86CCD5CC0E0"]}]'
      }],
      [{ workstreamIds: '["0C97D34E-2EE6-4CB2-B227-498C05A9FE2E"]' }],
      [{ location1Ids: '["75A72060-7AD1-43F7-837A-6611EA58A8F8"]' }],
      [{ location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' }],
      [{ location3Ids: '["4E18DEC9-7F6A-42A9-B794-B9AA7CA1784A"]' }],
      [  {
        businessProcessLevel1Ids: '["CBFDD8CA-837D-495E-8E6C-F68B0F302034"]'
      }],
      [  {
        businessProcessLevel2Ids: '["225EB685-6848-4F7C-8C64-CCAA22A7AD16"]'
      }],
      [     {
        businessProcessLevel3Ids: '["75E96671-38CF-4178-8869-678F5D811C04"]'
      }],
      [{ notes: '{"notesDescription":"","modifiedBy":"AnithaAlice Alexmartin","ModifiedOn":"04-01-2024"}' }],
      [
        {
          employeeExperience: 2,
          leadership: 1,
          cultureAndBehaviour: 3,
          learningOrSkilling: 2,
          IDE: 3,
          governance: 1,
          opModel: 2,
          orgDesign: 3,
          processAndProcedures: 2,
          sustainability: 3,
          rolesAndResponsibilities: 3,
          waysOfWorking: 2,
          dataAndAnalytics: 1,
          insightsAndReporting: 3,
          security: 5,
          systemsAndPlatforms: 2,
          toolsAndTemplates: 1
        }
      ]
    ];

    executeQuery.mockResolvedValue(mockCiResult);

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);

    const result = await getChangeImpactDetailsV3(
      "1EA88D3B-5504-41F8-8C92-017A4EE23DE3"
    );
    expect(convertToNewLine).toHaveBeenCalledWith(mockCiResult[0][0].summary);
    expect(result).toHaveProperty("title");
    expect(result).toHaveProperty("id");
  });

  it("success scenario without data", async () => {
    const mockCiResult = [
      [
        {
          id: '1266BA53-F9A1-4244-AB44-B1E7A428664D',
          changeImpactId: 'CI-0418',
          title: 'sampleCI01-May03-1',
          startDate: '09-20-2024',
          summary: 'Employees should be responsible for their careers',
          creator: 'Ajay Ghanshala',
          currentState: 'Roles are primarily performed in high cost locations.',
          futureState: 'Recruit and develop Senior GSL Lawyers in the GLN to support GSL Team',
          owner: 'Ajay;onkar',
          riskLevel: 'High',
          riskLikelihood: 'Low',
          projectDependenciesIds: null,
          endDate: '09-21-2024',
          degreeOfImpactPeople: 'High',
          degreeOfImpactProcess: 'High',
          degreeOfImpactTechnology: 'Medium'
        }],
        [{
          level04: '[{"id":"D22C5110-198C-4B53-B700-94507DD5F401","perceptionOfChange":"Neutral","personaIds":["A74724F2-2907-4A4C-801D-299A72C91020","443E4FCC-4989-4F6E-B73E-C976F61789C4"]}]'
        }],
        [{ workstreamIds: null }],
        [{ location1Ids: '["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"]' }],
        [{ location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' }],
        [{ location3Ids: '["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]' }],
        [{
          businessProcessLevel1Ids: null
        }],
        [{
          businessProcessLevel2Ids: null
        }],
        [{
          businessProcessLevel3Ids: null
        }],
        [{ notes: null }],
      [
        {
          employeeExperience: 2,
          leadership: 1,
          cultureAndBehaviour: 3,
          learningOrSkilling: 2,
          IDE: 3,
          governance: 1,
          opModel: 2,
          orgDesign: 3,
          processAndProcedures: 2,
          sustainability: 3,
          rolesAndResponsibilities: 3,
          waysOfWorking: 2,
          dataAndAnalytics: 1,
          insightsAndReporting: 3,
          security: 5,
          systemsAndPlatforms: 2,
          toolsAndTemplates: 1
        }
      ]    
    ];

    executeQuery.mockResolvedValue(mockCiResult);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);

    const result = await getChangeImpactDetailsV3(
      "1266BA53-F9A1-4244-AB44-B1E7A428664D"
    );
    expect(result.businessProcessLevel1Ids).toEqual(null);

  });


  it('Checking ID Presence - Returns null', () => {
    const results = [[{ id: null }]];

    expect(results[0][0].id).toBeNull();
  });

  it("Inactive record - forbidden Error", async () => {
    const mockCiResult = [[]]
    executeQuery.mockResolvedValue(mockCiResult);
    await expect(getChangeImpactDetailsV3("1EA88D3B-5504-41F8-8C92-017A4EE23DE3")).rejects.toThrow(ForbiddenError)

  })

  it("null scenario", async () => {
    const mockCiResult = [
      [
        {
          id: null
        }
      ]
    ];

    executeQuery.mockResolvedValue(mockCiResult);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);

    const result = await getChangeImpactDetailsV3(
      "1EA88D3B-5504-41F8-8C92-017A4EE23DE3"
    );
    expect(result).toBeNull();
  });

  it("Error scenario- sp failed, custom error", async () => {

    const mockCiResult = [
      [
        {
          "error": "[{\"status\":403, \"message\":\"Forbidden\"}]",
        }
      ]
    ];

    executeQuery.mockResolvedValue(mockCiResult);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);
    await expect(getChangeImpactDetailsV3("1EA88D3B-5504-41F8-8C92-017A4EE23DE3", "B8A89AC7-BDFC-4205-B55B-5CF31B94A38D")).rejects.toThrow(CustomError)
  });


});

describe("getChangeImpactDetailsV4", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario with data", async () => {
    const mockCiResult = [
      [
        {
          id: '1EA88D3B-5504-41F8-8C92-017A4EE23DE3',
          changeimpactId: 'CI-0352',
          title: 'Financial Modeling',
          startDate: '05-16-2024',
          summary: 'Introduce new platforms for financial modeling activities',
          creator: null,
          currentState: 'Financial modeling is manual and ill-organized',
          futureState: 'Expense management is automated and well-organized',
          owner: 'IT Lead',
          riskLevel: 'Low',
          riskLikelihood: 'High',
          changeImpactState: 'Active',
          changeImpactStatus: 'In Progress',
          projectDependenciesIds: null,
          endDate: '',
          degreeOfImpactPeople: 'High',
          degreeOfImpactProcess: 'Very Low',
          degreeOfImpactTechnology: 'Low',
          AIGeneratedFields: 'Field1 | Field2'
        }
      ],
      [
        {
          id: 'ECC1E84B-470E-49E8-BDEA-8A838137860F',
          perceptionOfChange: 'TBD',
          personaIds: '["4A206C7F-622A-48AE-9EB3-A86CCD5CC0E0"]'
        }
      ],
      [{ workstreamIds: '["0C97D34E-2EE6-4CB2-B227-498C05A9FE2E"]' }],
      [{ location1Ids: '["75A72060-7AD1-43F7-837A-6611EA58A8F8"]' }],
      [{ location2Ids: '["0555757E-72D2-41A0-AB3A-727F127B0884"]' }],
      [{ location3Ids: '["4E18DEC9-7F6A-42A9-B794-B9AA7CA1784A"]' }],
      [{ businessProcessLevel1Ids: '["CBFDD8CA-837D-495E-8E6C-F68B0F302034"]' }],
      [{ businessProcessLevel2Ids: '["225EB685-6848-4F7C-8C64-CCAA22A7AD16"]' }],
      [{ businessProcessLevel3Ids: '["75E96671-38CF-4178-8869-678F5D811C04"]' }],
      [{ notes: '{"notesDescription":"","modifiedBy":"AnithaAlice Alexmartin","ModifiedOn":"04-01-2024"}' }],
      [
        {
          employeeExperience: 2,
          leadership: 1,
          cultureAndBehaviour: 3,
          learningOrSkilling: 2,
          IDE: 3,
          governance: 1,
          opModel: 2,
          orgDesign: 3,
          processAndProcedures: 2,
          sustainability: 3,
          rolesAndResponsibilities: 3,
          waysOfWorking: 2,
          dataAndAnalytics: 1,
          insightsAndReporting: 3,
          security: 5,
          systemsAndPlatforms: 2,
          toolsAndTemplates: 1
        }
      ],
      [{ assignedIntervention: 'Intervention1' }]
    ];

    executeQuery.mockResolvedValue(mockCiResult);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);

    const mockContext = {
      userInfoUId: 'mockUserInfoUId',
      roles: ['mockRole']
    };

    const result = await getChangeImpactDetailsV4(
      "1EA88D3B-5504-41F8-8C92-017A4EE23DE3",
      "clientUId",
      mockContext
    );
    expect(convertToNewLine).toHaveBeenCalledWith(mockCiResult[0][0].summary);
    expect(result).toHaveProperty("title");
    expect(result).toHaveProperty("id");
  });

  it("success scenario without data", async () => {
    const mockCiResult = [
      [
        {
          id: '1266BA53-F9A1-4244-AB44-B1E7A428664D',
          changeImpactId: 'CI-0418',
          title: 'sampleCI01-May03-1',
          startDate: '09-20-2024',
          summary: 'Employees should be responsible for their careers',
          creator: 'Ajay Ghanshala',
          currentState: 'Roles are primarily performed in high cost locations.',
          futureState: 'Recruit and develop Senior GSL Lawyers in the GLN to support GSL Team',
          owner: 'Ajay',
          riskLevel: 'High',
          riskLikelihood: 'Low',
          changeImpactState: 'Inactive',
          changeImpactStatus: 'Completed',
          projectDependenciesIds: null,
          endDate: '09-21-2024',
          degreeOfImpactPeople: 'High',
          degreeOfImpactProcess: 'High',
          degreeOfImpactTechnology: 'Medium',
          AIGeneratedFields: 'Field1 | Field2'
        }
      ],
      [
        {
          id: 'D22C5110-198C-4B53-B700-94507DD5F401',
          perceptionOfChange: 'Neutral',
          personaIds: '["A74724F2-2907-4A4C-801D-299A72C91020","443E4FCC-4989-4F6E-B73E-C976F61789C4"]'
        }
      ],
      [{ workstreamIds: null }],
      [{ location1Ids: '["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"]' }],
      [{ location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' }],
      [{ location3Ids: '["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]' }],
      [{ businessProcessLevel1Ids: null }],
      [{ businessProcessLevel2Ids: null }],
      [{ businessProcessLevel3Ids: null }],
      [{ notes: null }],
      [
        {
          employeeExperience: 2,
          leadership: 1,
          cultureAndBehaviour: 3,
          learningOrSkilling: 2,
          IDE: 3,
          governance: 1,
          opModel: 2,
          orgDesign: 3,
          processAndProcedures: 2,
          sustainability: 3,
          rolesAndResponsibilities: 3,
          waysOfWorking: 2,
          dataAndAnalytics: 1,
          insightsAndReporting: 3,
          security: 5,
          systemsAndPlatforms: 2,
          toolsAndTemplates: 1
        }
      ],
      [{ assignedIntervention: 'Intervention1' }]
    ];

    executeQuery.mockResolvedValue(mockCiResult);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);

    const mockContext = {
      userInfoUId: 'mockUserInfoUId',
      roles: ['mockRole']
    };

    const result = await getChangeImpactDetailsV4(
      "1266BA53-F9A1-4244-AB44-B1E7A428664D",
      "clientUId",
      mockContext
    );
    expect(result.businessProcessLevel1Ids).toEqual(null);
  });

  it('Checking ID Presence - Returns null',  async ()  => {
    const results = [[{ id: null }]];

    executeQuery.mockResolvedValue(results);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: results })
    };
    getRequest.mockResolvedValue(mockRequest);

    const mockContext = {
      userInfoUId: 'mockUserInfoUId',
      roles: ['mockRole']
    };

    const result = await getChangeImpactDetailsV4(
      "1EA88D3B-5504-41F8-8C92-017A4EE23DE3",
      "clientUId",
      mockContext
    );
    expect(result).toBeNull();
  });

  it("Inactive record - forbidden Error", async () => {
    const mockCiResult = [[]];
    executeQuery.mockResolvedValue(mockCiResult);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);

    await expect(getChangeImpactDetailsV4("1EA88D3B-5504-41F8-8C92-017A4EE23DE3", "clientUId", {})).rejects.toThrow(ForbiddenError);
  });

  it("null scenario", async () => {
    const mockCiResult = [
      [
        {
          id: null
        }
      ]
    ];

    executeQuery.mockResolvedValue(mockCiResult);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);

    const mockContext = {
      userInfoUId: 'mockUserInfoUId',
      roles: ['mockRole']
    };

    const result = await getChangeImpactDetailsV4(
      "1EA88D3B-5504-41F8-8C92-017A4EE23DE3",
      "clientUId",
      mockContext
    );
    expect(result).toBeNull();
  });

  it("Error scenario- sp failed, custom error", async () => {
    const mockCiResult = [
      [
        {
          "error": "[{\"status\":403, \"message\":\"Forbidden\"}]",
        }
      ]
    ];

    executeQuery.mockResolvedValue(mockCiResult);
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: mockCiResult })
    };
    getRequest.mockResolvedValue(mockRequest);
    const mockContext = {
      userInfoUId: 'mockUserInfoUId',
      roles: ['mockRole']
    };
    await expect(getChangeImpactDetailsV4("1EA88D3B-5504-41F8-8C92-017A4EE23DE3", "clientUId", mockContext)).rejects.toThrow(CustomError);
  });
});

