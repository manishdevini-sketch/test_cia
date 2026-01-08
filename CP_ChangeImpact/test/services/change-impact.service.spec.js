const { ChangeImpactModel } = require("../../models/change-impact.model");
const { CILocationModel } = require("../../models/ci-location.model");
const { CIStakeholderModel } = require("../../models/ci-stakeholder.model");
const { CIWorkstreamModel } = require("../../models/ci-workstream.model");
const {
  createChangeImpact,
  readChangeImpact,
  updateChangeImpact,
  bulkCreateChangeImpact,
  readChangeImpactExperience,
  readChangeImpactPerception,
  getOverallCIScores,
  getOverallCIScoresV2,
  getStakeholderGroupByPerceptions,
  getOverallCIScoresV3,
  getChangeImpactSummaryByOrganization
} = require("../../services/change-impact.service");
const {getOverallCIScore,callStoredProcedure,getStakeholderGroupByPerception
} = require('@cp/common') 
jest.mock("../../config/database", () => require("../mock-sequelize"));
const sequelize = require("../../config/database");

jest.mock('@cp/common', () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    callStoredProcedure: jest.fn(),
    getOverallCIScore: jest.fn(),
    getStakeholderGroupByPerception: jest.fn(),
  };
})


describe("change-impact.service", () => {
  describe("createChangeImpact", () => {
    const projectId = "dceb64d0-6da4-4b06-abf3-0bb2cb9b78e5";
    let payload;

    beforeEach(() => {
      payload = {
        title: "Sample Title 6",
        summary: "This is a sample summary of the project.",
        currentState: "This is the current state of the project.",
        futureState: "This is the expected future state of the project.",
        creator: "John Doe",
        owner: "John Doe",
        startDate: "2023-08-20T00:00:00.000Z",
        endDate: "2023-09-01T00:00:00.000Z",
        degreeOfImpactPeople: 1,
        degreeOfImpactProcess: 2,
        degreeOfImpactTechnology: 3,
        riskLevel: "Medium",
        riskLikelihood: "High",
        stakeholders: [
          {
            stakeholderUId: "2f7623dd-9235-4c94-b11f-07d886561afb",
            perceptionOfChange: "Neutral",
          },
        ],
        locations: {
          location1: "769b7466-9349-49d5-9d4f-457c2ea67988",
          location2: "21f4bb5d-8ae3-4a05-ba71-20cf52675526",
          location3: "209bc9a3-fcec-40ea-8283-a30b3e81bfd5",
        },
        workstreams: ["0825584c-6c4f-46cb-a7eb-bbc291155782"],
        projectDependencies: ["790cae38-1e7e-436a-a13e-f1d4a58bc58d"],
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should create a new change impact", async () => {
      const ciSpy = jest.spyOn(ChangeImpactModel, "create");
      const stakeholderSpy = jest.spyOn(CIStakeholderModel, "bulkCreate");
      const locationSpy = jest.spyOn(CILocationModel, "create");
      const workstreamSpy = jest.spyOn(CIWorkstreamModel, "bulkCreate");

      const result = await createChangeImpact(projectId, payload);

      expect(result).toMatchObject(payload);
      expect(ciSpy).toHaveBeenCalled();
      expect(stakeholderSpy).toHaveBeenCalled();
      expect(locationSpy).toHaveBeenCalled();
      expect(workstreamSpy).toHaveBeenCalled();
    });
  });

  describe("readChangeImpact", () => {
    const changeImpactModels = [
      {
        dataValues: {
          uid: "F2B36D93-C50E-43E2-8338-48031D840699",
          id: 30,
          projectUId: "790CAE38-1E7E-436A-A13E-F1D4A58BC58D",
          title: "Sample Title 1",
          summary: "This is a sample summary of the project.",
          currentState: "This is the current state of the project.",
          futureState: "This is the expected future state of the project.",
          creator: "John Doe",
          owner: "John Doe",
          startDate: "2023-08-18",
          endDate: "2023-08-30",
          degreeOfImpactPeople: 1,
          degreeOfImpactProcess: 2,
          degreeOfImpactTechnology: 3,
          riskLevel: "Medium",
          riskLikelihood: "High",
          projectDependencies: "790cae38-1e7e-436a-a13e-f1d4a58bc58d",
          createdAt: "2023-12-12T15:28:20.997Z",
          updatedAt: "2023-12-12T15:28:20.997Z",
          stakeholders: [
            {
              dataValues: {
                uid: "0F13B7C2-1BFB-46FB-B156-3DA908C5E3C5",
                name: "Sample Stakeholder 02",
                CILevel04Map: {
                  dataValues: {
                    perceptionOfChange: "Neutral",
                  },
                  createdAt: "2023-12-12T15:28:21.007Z",
                  updatedAt: "2023-12-12T15:28:21.007Z",
                },
              },
            },
            {
              dataValues: {
                uid: "2F7623DD-9235-4C94-B11F-07D886561AFB",
                name: "Sample Stakeholder 01",
                CILevel04Map: {
                  dataValues: {
                    perceptionOfChange: "Positive",
                  },
                  createdAt: "2023-12-12T15:28:21.007Z",
                  updatedAt: "2023-12-12T15:28:21.007Z",
                },
              },
            },
          ],
          location1: [
            {
              uid: "769B7466-9349-49D5-9D4F-457C2EA67988",
              level1: "Sample Location Level 01",
              CILevel04Location: {
                createdAt: "2023-12-12T15:28:21.010Z",
                updatedAt: "2023-12-12T15:28:21.010Z",
              },
            },
          ],
          location2: [
            {
              uid: "21F4BB5D-8AE3-4A05-BA71-20CF52675526",
              level2: "Sample Location Level 02",
              CILevel04Location: {
                createdAt: "2023-12-12T15:28:21.010Z",
                updatedAt: "2023-12-12T15:28:21.010Z",
              },
            },
          ],
          location3: [
            {
              uid: "209BC9A3-FCEC-40EA-8283-A30B3E81BFD5",
              level3: "Sample Location Level 03",
              CILevel04Location: {
                createdAt: "2023-12-12T15:28:21.010Z",
                updatedAt: "2023-12-12T15:28:21.010Z",
              },
            },
          ],

          workstreams: [
            {
              uid: "0825584C-6C4F-46CB-A7EB-BBC291155782",
              name: "Sample Workstream 01",
              CIWorkstreamMap: {
                createdAt: "2023-12-12T15:28:21.027Z",
                updatedAt: "2023-12-12T15:28:21.027Z",
              },
            },
            {
              uid: "8E483178-7B1A-4BE6-B335-174EB49B31C6",
              name: "Sample Workstream 02",
              CIWorkstreamMap: {
                createdAt: "2023-12-12T15:28:21.027Z",
                updatedAt: "2023-12-12T15:28:21.027Z",
              },
            },
          ],
        },
      },
    ];

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should get all change impacts", async () => {
      const findAllSpy = jest
        .spyOn(ChangeImpactModel, "findAll")
        .mockReturnValue(changeImpactModels);

      await readChangeImpact();

      expect(findAllSpy).toHaveBeenCalled();
    });

    it("should throw any error querying database", async () => {
      const spy = jest
        .spyOn(ChangeImpactModel, "findAll")
        .mockReturnValue(Promise.reject(new Error()));

      let error = null;

      expect.assertions(2);

      try {
        await readChangeImpact();
      } catch (err) {
        error = err;
      }

      expect(spy).toHaveBeenCalled();
      expect(error).toBeInstanceOf(Error);
    });
  });

  describe("updateChangeImpact", () => {
    const changeImpactModel = {
      title: "Sample Title 1",
      stakeholders: [
        {
          stakeholderUId: "2f7623dd-9235-4c94-b11f-07d886561afb",
          perceptionOfChange: "Neutral",
        },
      ],
      locations: {
        location1: "769b7466-9349-49d5-9d4f-457c2ea67988",
        location2: "21f4bb5d-8ae3-4a05-ba71-20cf52675526",
        location3: "209bc9a3-fcec-40ea-8283-a30b3e81bfd5",
      },
      workstreams: ["0825584c-6c4f-46cb-a7eb-bbc291155782"],
      projectDependencies: ["790cae38-1e7e-436a-a13e-f1d4a58bc58d"],
      update: jest.fn(),
    };
    const projectId = "89d635f7-ef0b-43f5-9c3b-6eaee3ded276";
    const changeImpactId = "ffff5478-04a4-422d-a2fe-b07ab58a4355";
    let payload;

    beforeEach(() => {
      payload = {
        ...changeImpactModel,
        title: "Sample Title 1",
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should update a change impact", async () => {
      const ciFindOneSpy = jest
        .spyOn(ChangeImpactModel, "findOne")
        .mockReturnValue(changeImpactModel);
      const shDestroySpy = jest.spyOn(CIStakeholderModel, "destroy");
      const shBulkCreateSpy = jest.spyOn(CIStakeholderModel, "bulkCreate");
      const locDestroySpy = jest.spyOn(CILocationModel, "destroy");
      const locCreateSpy = jest.spyOn(CILocationModel, "create");
      const wsDestroySpy = jest.spyOn(CIWorkstreamModel, "destroy");
      const wsBulkCreateSpy = jest.spyOn(CIWorkstreamModel, "bulkCreate");

      await updateChangeImpact(projectId, changeImpactId, payload);

      expect(ciFindOneSpy).toHaveBeenCalled();
      expect(changeImpactModel.update).toHaveBeenCalled();
      expect(shDestroySpy).toHaveBeenCalled();
      expect(shBulkCreateSpy).toHaveBeenCalled();
      expect(locDestroySpy).toHaveBeenCalled();
      expect(locCreateSpy).toHaveBeenCalled();
      expect(wsDestroySpy).toHaveBeenCalled();
      expect(wsBulkCreateSpy).toHaveBeenCalled();
    });

    it("should throw 404 not found error", async () => {
      const ciFindOneSpy = jest
        .spyOn(ChangeImpactModel, "findOne")
        .mockReturnValue();

      let error = null;

      expect.assertions(2);

      try {
        await updateChangeImpact(projectId, changeImpactId, payload);
      } catch (err) {
        error = err;
      }

      expect(ciFindOneSpy).toHaveBeenCalled();
      expect(error).toBeInstanceOf(Error);
    });
  });

  describe("bulkCreateChangeImpact", () => {
    const projectId = "dceb64d0-6da4-4b06-abf3-0bb2cb9b78e5";
    let payload;

    beforeEach(() => {
      payload = [
        {
          title: "Sample Title 01",
          summary: "This is a sample summary of the project.",
          currentState: "This is the current state of the project.",
          futureState: "This is the expected future state of the project.",
          creator: "John Doe",
          owner: "John Doe",
          startDate: "2023-08-20T00:00:00.000Z",
          endDate: "2023-09-01T00:00:00.000Z",
          degreeOfImpactPeople: 1,
          degreeOfImpactProcess: 2,
          degreeOfImpactTechnology: 3,
          riskLevel: "Medium",
          riskLikelihood: "High",
          stakeholders: [
            {
              stakeholderUId: "2f7623dd-9235-4c94-b11f-07d886561afb",
              perceptionOfChange: "Neutral",
            },
          ],
          locations: {
            location1: "769b7466-9349-49d5-9d4f-457c2ea67988",
            location2: "21f4bb5d-8ae3-4a05-ba71-20cf52675526",
            location3: "209bc9a3-fcec-40ea-8283-a30b3e81bfd5",
          },
          workstreams: ["0825584c-6c4f-46cb-a7eb-bbc291155782"],
          projectDependencies: ["790cae38-1e7e-436a-a13e-f1d4a58bc58d"],
        },
      ];
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should bulk create change impacts", async () => {
      const ciSpy = jest.spyOn(ChangeImpactModel, "bulkCreate");
      const stakeholderSpy = jest.spyOn(CIStakeholderModel, "bulkCreate");
      const locationSpy = jest.spyOn(CILocationModel, "bulkCreate");
      const workstreamSpy = jest.spyOn(CIWorkstreamModel, "bulkCreate");

      await bulkCreateChangeImpact(projectId, payload);

      expect(ciSpy).toHaveBeenCalled();
      expect(stakeholderSpy).toHaveBeenCalled();
      expect(locationSpy).toHaveBeenCalled();
      expect(workstreamSpy).toHaveBeenCalled();
    });

    it("should throw any error during DB transaction", async () => {
      const spy = jest
        .spyOn(ChangeImpactModel, "bulkCreate")
        .mockReturnValue(Promise.reject(new Error()));

      let error = null;

      expect.assertions(2);

      try {
        await bulkCreateChangeImpact(projectId, payload);
      } catch (err) {
        error = err;
      }

      expect(spy).toHaveBeenCalled();
      expect(error).toBeInstanceOf(Error);
    });
  });

  describe("readChangeImpactExperience", () => {
    const projectId = "89d635f7-ef0b-43f5-9c3b-6eaee3ded276";
    const summary = {
      totalImpacts: 3,
      peopleScore: 2.33,
      processScore: 3.33,
      technologyScore: 1,
      peopleCount: 3,
      processCount: 3,
      technologyCount: 2,
      peopleRating: "Medium",
      processRating: "High",
      technologyRating: "Very Low",
    };

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should get change impact summary", async () => {
      const querySpy = jest
        .spyOn(sequelize, "query")
        .mockReturnValue([summary]);

      const result = await readChangeImpactExperience(projectId);

      expect(querySpy).toHaveBeenCalled();
      expect(result).toEqual(summary);
    });

    it("should return null if project has no change imapcts", async () => {
      const querySpy = jest.spyOn(sequelize, "query").mockReturnValue([]);

      const result = await readChangeImpactExperience(projectId);

      expect(querySpy).toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it("should throw any error querying database", async () => {
      const querySpy = jest
        .spyOn(sequelize, "query")
        .mockReturnValue(Promise.reject(new Error()));

      let error = null;

      expect.assertions(2);

      try {
        await readChangeImpactExperience(projectId);
      } catch (err) {
        error = err;
      }

      expect(querySpy).toHaveBeenCalled();
      expect(error).toBeInstanceOf(Error);
    });
  });

  describe("readChangeImpactPerception", () => {
    const projectId = "89d635f7-ef0b-43f5-9c3b-6eaee3ded276";
    const perceptions = [
      {
        stakeholderName: "A & B",
        positive: 2,
        neutral: 1,
        negative: 0,
        total: 3,
      },
      {
        stakeholderName: "Cloud Native",
        positive: 0,
        neutral: 2,
        negative: 1,
        total: 3,
      },
    ];

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should get change impact perceptions", async () => {
      const querySpy = jest
        .spyOn(sequelize, "query")
        .mockReturnValue(perceptions);

      const result = await readChangeImpactPerception(projectId);

      expect(querySpy).toHaveBeenCalled();
      expect(result).toEqual(perceptions);
    });

    it("should return null if project has no change imapcts", async () => {
      const querySpy = jest.spyOn(sequelize, "query").mockReturnValue([]);

      const result = await readChangeImpactPerception(projectId);

      expect(querySpy).toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it("should throw any error querying database", async () => {
      const querySpy = jest
        .spyOn(sequelize, "query")
        .mockReturnValue(Promise.reject(new Error()));

      let error = null;

      expect.assertions(2);

      try {
        await readChangeImpactPerception(projectId);
      } catch (err) {
        error = err;
      }

      expect(querySpy).toHaveBeenCalled();
      expect(error).toBeInstanceOf(Error);
    });
  });
  describe("getStakeholderGroupByPerceptions", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should return null if the result is empty", async () => {
      callStoredProcedure.mockResolvedValue([[]]);
        getStakeholderGroupByPerception.mockReturnValue({perceptionDetails:[], maxCount: {}});     
     

          const details = {
             ids:"projectId",
          level:"level",
            workstreams: [],
            stakeholders: [],
            location1: [],
            location2: [],
            location3: [],
            bph1: [],
            bph2: [],
            bph3: [],
            sequelize,
          }
          const result = await getStakeholderGroupByPerceptions(details,
            "ctx"
          );
      
          expect(result).toEqual(null);
    });
  
    it("should return the stakeholder perception details and count", async () => {
      const mockResult =   [
        [
          {
            stakeholderName: "A & B",
            positive: 2,
            neutral: 1,
            negative: 0,
            total: 3,
          },
          {
            stakeholderName: "Cloud Native",
            positive: 0,
            neutral: 2,
            negative: 1,
            total: 3,
          },
     
        ],   
      ];  
      callStoredProcedure.mockResolvedValue(mockResult);
      const mockReturn = {perceptionDetails:[{
        stakeholderName: "A & B",
        positive: 2,
        neutral: 1,
        negative: 0,
        total: 3,
      },
      {
        stakeholderName: "Cloud Native",
        positive: 0,
        neutral: 2,
        negative: 1,
        total: 3,
      },], maxCount: {
        "TBD": 26,
        "negative": 5,
        "neutral": 31,
        "positive": 15
      }
        };
        getStakeholderGroupByPerception.mockReturnValue(mockReturn);
        const details = {
          ids:  "projectId",
          level:"level",
          workstreams: ["workstream1", "workstream2"],
          stakeholders: ["stakeholder1", "stakeholder2"],
          location1:  ["location1",],
          location2: ["location2"],
          location3: ["location3"],
          bph1: ["bph1"],
          bph2: ["bph2"],
          bph3: ["bph3"], 
          sequelize,
        }
      const result = await getStakeholderGroupByPerceptions(details,        "ctx"      );
      expect(result).toEqual({
        perceptionDetails: [
          {
            stakeholderName: "A & B",
            positive: 2,
            neutral: 1,
            negative: 0,
            total: 3,
          },
          {
            stakeholderName: "Cloud Native",
            positive: 0,
            neutral: 2,
            negative: 1,
            total: 3,
          },
        ],
        maxCount:{ "TBD": 26,
          "negative": 5,
          "neutral": 31,
          "positive": 15,}
      });
    });

    it("should expect error", async () => {
      callStoredProcedure.mockResolvedValue(Promise.reject(new Error()));
      let error=null;
      try {
        const details = {
          ids:  "projectId",
          level:"level",
          workstreams: ["workstream1", "workstream2"],
          stakeholders: ["stakeholder1", "stakeholder2"],
          location1:  ["location1",],
          location2: ["location2"],
          location3: ["location3"],
          bph1: ["bph1"],
          bph2: ["bph2"],
          bph3: ["bph3"], 
          sequelize,
        }
       await getStakeholderGroupByPerceptions(details,"ctx"  );
    } catch (err) { 
      error = err;
    }
    expect(callStoredProcedure).toHaveBeenCalled();
    expect(error).toBeInstanceOf(Error);
    });
  });
  
  describe("getOverallCIScores", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    it("should return the overall CI scores", async () => {
  
      const mockResult =  [
        [
           {
            people_count: 0,
             people_average: 0,
            process_count: 0,
            process_average: 0,
            technology_count: 0,
             technology_average: 0,
      
             totalCICount: 0,
            TotalCategory: 3
          }
         ],
         0
       ]
       
       callStoredProcedure.mockResolvedValue(mockResult);
       getOverallCIScore.mockReturnValue({
           peopleImpactLevel: 'No Impact',
           peoplePercentage: null,
           processImpactLevel: 'No Impact',
           processPercentage: null,
           technologyImpactLevel: 'No Impact',
           technologyPercentage: null
         });

         const details={
          ids: "0E495C1C-7418-4B61-843A-056887572907",
          level: "PROGRAM",
          workstreams:[],
          stakeholders:[],
          location1:[],
          location2:[],
          location3:[],
          bph1:[],
          bph2:[],
          bph3:[],
          sequelize,
          context:{},
        }
      const result = await getOverallCIScores(details);

      const expected = [{"averageScore": 0, "count": 0, "impactLevel": "No Impact", "label": "People", "percentage": 0}, 
        {"averageScore": 0, "count": 0, "impactLevel": "No Impact", "label": "Process", "percentage": 0}, {"averageScore": 0, "count": 0, "impactLevel": "No Impact", "label": "Technology", "percentage": 0}, {"totalCICount": 0}]
      expect(result).toEqual(expected);
    });

    it("should expect error", async () => {
  
      callStoredProcedure.mockResolvedValue(Promise.reject(new Error()));
      let error=null;
      try {
        const details={
          ids: "0E495C1C-7418-4B61-843A-056887572907",
          level: "PROGRAM",
          workstreams:[],
          stakeholders:[],
          location1:[],
          location2:[],
          location3:[],
          bph1:[],
          bph2:[],
          bph3:[],
          sequelize:sequelize,
          context:{},
        }
       const result = await getOverallCIScores(details);
      } catch (err) {
       error = err;
     }
     expect(callStoredProcedure).toHaveBeenCalled();
     expect(error).toBeInstanceOf(Error);
   });
  });

  describe("getOverallCIScoresV2", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    it("should return the overall CI scores", async () => {
  
      const mockResult =  [
        [
           {
            people_count: 0,
             people_average: 0,
            process_count: 0,
            process_average: 0,
            technology_count: 0,
             technology_average: 0,
      
             totalCICount: 0,
            TotalCategory: 3
          }
         ],
         0
       ]
       
       callStoredProcedure.mockResolvedValue(mockResult);
       getOverallCIScore.mockReturnValue({
           peopleImpactLevel: 'No Impact',
           peoplePercentage: null,
           processImpactLevel: 'No Impact',
           processPercentage: null,
           technologyImpactLevel: 'No Impact',
           technologyPercentage: null
         });

         const details={
          ids: "0E495C1C-7418-4B61-843A-056887572907",
          level: "PROGRAM",
          workstreams:[],
          level1:[],
          level2:[],
          level3:[],
          stakeholders:[],
          location1:[],
          location2:[],
          location3:[],
          bph1:[],
          bph2:[],
          bph3:[],
          sequelize,
          context:{},
        }
      const result = await getOverallCIScoresV2(details);

      const expected = [{"averageScore": 0, "count": 0, "impactLevel": "No Impact", "label": "People", "percentage": 0}, 
        {"averageScore": 0, "count": 0, "impactLevel": "No Impact", "label": "Process", "percentage": 0}, {"averageScore": 0, "count": 0, "impactLevel": "No Impact", "label": "Technology", "percentage": 0}, {"totalCICount": 0}]
      expect(result).toEqual(expected);
    });

    it("should expect error", async () => {
  
      callStoredProcedure.mockResolvedValue(Promise.reject(new Error()));
      let error=null;
      try {
        const details={
          ids: "0E495C1C-7418-4B61-843A-056887572907",
          level: "PROGRAM",
          workstreams:[],
          level1:[],
          level2:[],
          level3:[],
          stakeholders:[],
          location1:[],
          location2:[],
          location3:[],
          bph1:[],
          bph2:[],
          bph3:[],
          sequelize:sequelize,
          context:{},
        }
       const result = await getOverallCIScoresV2(details);
      } catch (err) {
       error = err;
     }
     expect(callStoredProcedure).toHaveBeenCalled();
     expect(error).toBeInstanceOf(Error);
   });
  });

  describe("getOverallCIScoresV3", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
    it("should return the overall CI scores-getOverallCIScoresV3", async () => {
  
      const mockResult = [
        [
          {
            personaCategories: JSON.stringify([
              {
                personaName: "Persona 1",
                totalpersonaciavg: 3.5,
                peopleAvg: 3.0,
                processAvg: 4.0,
                technologyAvg: 3.5,
                employeeExperienceAvg: 3.2,
                leadershipAvg: 3.8,
                cultureBehaviorChangeAvg: 3.1,
                learningSkillingAvg: 3.6,
                ideAvg: 3.4,
                opModelAvg: 3.7,
                processProceduresAvg: 3.3,
                orgDesignAvg: 3.9,
                rolesResponsibilitiesAvg: 3.5,
                workingWaysAvg: 3.2,
                governanceAvg: 3.8,
                sustainabilityAvg: 3.6,
                dataAnalyticsAvg: 3.4,
                insightsReportingAvg: 3.7,
                securityAvg: 3.5,
                systemPlatformAvg: 3.8,
                toolsTemplateAvg: 3.6,
              },
            ]),
          },
          {
            stakeholderDetails: JSON.stringify([
              {
                personaName: "Persona 1",
                level04UId: "12345",
                name: "Stakeholder Group 1",
                perception_of_change: "Positive",
                projectUId: "67890",
              },
            ]),
          },
        ],
      ];
       
       callStoredProcedure.mockResolvedValue(mockResult);
      //  getOverallCIScore.mockReturnValue({
      //      peopleImpactLevel: 'No Impact',
      //      peoplePercentage: null,
      //      processImpactLevel: 'No Impact',
      //      processPercentage: null,
      //      technologyImpactLevel: 'No Impact',
      //      technologyPercentage: null
      //    });

         const params={
          ids: "0E495C1C-7418-4B61-843A-056887572907",
          level: "PROGRAM",
          workstreams:[],
          level1:[],
          level2:[],
          level3:[],
          stakeholders:[],
          location1:[],
          location2:[],
          location3:[],
          bph1:[],
          bph2:[],
          bph3:[],
          sequelize,
          context:{},
        }
      const result = await getOverallCIScoresV3(params);    
      expect(result).toHaveProperty("category");
    });
  //   it("should expect error getOverallCIScoresV3", async () => {
  
  //     callStoredProcedure.mockResolvedValue(Promise.reject(new Error()));
  //     let error=null;
  //     try {
  //       const params={
  //         ids: "0E495C1C-7418-4B61-843A-056887572907",
  //         level: "PROGRAM",
  //         workstreams:[],
  //         level1:[],
  //         level2:[],
  //         level3:[],
  //         stakeholders:[],
  //         location1:[],
  //         location2:[],
  //         location3:[],
  //         bph1:[],
  //         bph2:[],
  //         bph3:[],
  //         sequelize:sequelize,
  //         context:{},
  //       }
  //      const result = await getOverallCIScoresV3(params);
  //     } catch (err) {
  //      error = err;
  //    }
  //    expect(callStoredProcedure).toHaveBeenCalled();
  //    expect(error).toBeInstanceOf(Error);
  //  });
  });
  describe("getChangeImpactSummaryByOrganization", () => {
    const params = {
      ids: "0E495C1C-7418-4B61-843A-056887572907",
      level: "PROGRAM",
      workstreams: [],
      level1: [],
      level2: [],
      level3: [],
      stakeholders: [],
      location1: [],
      location2: [],
      location3: [],
      bph1: [],
      bph2: [],
      bph3: [],
      sequelize,
      context: {},
    };

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should return the overall CI summary for organization", async () => {
      const mockResult = [
        [
          {
            level: "level1",
            id: "1",
            name: "Level 1",
            totalciavg: 1.5,
            peopleaverage: 1.2,
            processaverage: 1.3,
            technologyaverage: 1.4,
            cicount: 10,
            commscount: 5,
            perception_of_change: "Positive",
            employees: 100,
            employeeexperience_average: 1.1,
            leadership_average: 1.2,
            culturebehaviorchange_average: 1.3,
            learningskilling_average: 1.4,
            ide_average: 1.5,
            opmodel_average: 1.6,
            processprocedure_average: 1.7,
            orgdesign_average: 1.8,
            rolesresponsibilities_average: 1.9,
            workingways_average: 2.0,
            governance_average: 2.1,
            sustainability_average: 2.2,
            dataanalytics_average: 2.3,
            insightsreporting_average: 2.4,
            security_average: 2.5,
            systemplatform_average: 2.6,
            toolstemplate_average: 2.7,
          },
        ],
      ];

      callStoredProcedure.mockResolvedValue(mockResult);

      const result = await getChangeImpactSummaryByOrganization(params);

      expect(callStoredProcedure).toHaveBeenCalled();
      expect(result).toHaveProperty("level01");
      expect(result).toHaveProperty("level02");
      expect(result).toHaveProperty("level03");
      expect(result).toHaveProperty("level04");
    });

    it("should return null if no data is found", async () => {
      callStoredProcedure.mockResolvedValue([]);

      const result = await getChangeImpactSummaryByOrganization(params);

      expect(callStoredProcedure).toHaveBeenCalled();
      expect(result).toEqual({
        level01: [],
        level02: [],
        level03: [],
        level04: [],
      });
    });

    it("should throw an error if the stored procedure fails", async () => {
      callStoredProcedure.mockRejectedValue(new Error("Database error"));

      let error = null;

      try {
        await getChangeImpactSummaryByOrganization(params);
      } catch (err) {
        error = err;
      }

      expect(callStoredProcedure).toHaveBeenCalled();
      expect(error).toBeInstanceOf(Error);
      expect(error.message).toContain("Database error");
    });
  });
});
