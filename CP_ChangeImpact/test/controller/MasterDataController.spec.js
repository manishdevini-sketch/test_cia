const {
    getReferenceData,
} = require("../../controller/MasterDataController");
const { API_ROLES,callStoredProcedure,callStoredProcedureMsSQL,InternalError,CustomError } = require("@cp/common");
const mssqlDB = require("../../config/mssqldatabase");
jest.mock('@cp/common', () => {
    const originalModule = jest.requireActual("@cp/common");
    return {
      ...originalModule,
      callStoredProcedure: jest.fn(),
      callStoredProcedureMsSQL: jest.fn().mockResolvedValue({
        recordsets: [
          [
            {
              "WorkStreamName": "HR"
            },
            {
              "WorkStreamName": "Opera2Apr"
            },

          ]
        ]
      })
    };
  })
  jest.mock("../../config/database", () => {
    const originalModule = jest.requireActual("../../config/mockSequelize");
    return {
      ...originalModule,
      query: jest.fn(),
      QueryTypes: {
        RAW: "raw",
      },
      define: jest.fn(),
    };
  });

jest.mock("../../config/mssqldatabase", () => require("../../config/mockMSSQL"));

jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
  getRequest: jest.fn().mockReturnValue({
    input: jest.fn(),
    execute: jest.fn(),
    query: jest.fn()
  })
}));
  
describe("getMasterData", () => {
    afterEach(() => {
        jest.clearAllMocks();
      });
    const mockContext = {
        roles: [API_ROLES.ProgramEditor],
        userInfoUId: '80455f40-9b26-4705-a189-0218e6051730'
      };
    const mockRes={
        recordsets: [
          [
            {
              "WorkStreamName": "HR"
            },
            {
              "WorkStreamName": "Opera2Apr"
            },
            {
              "locationLevel1": "Africa",
              "locationLevel2": "Africa/Nigeria"
            },
            {
              "locationLevel1": "Asia",
              "locationLevel2": "Asia/China;Asia/India"
            },
            {
              "locationLevel1": "North America",
              "locationLevel2": "North America/Canada;North America/Mexico;North America/USA"
            },
            {
              "locationLevel2": "North America/Canada",
              "locationLevel3": "North America/Canada/Ontario"
            },
            {
              "locationLevel2": "Asia/China",
              "locationLevel3": "Asia/China/Beijing;Asia/China/Shanghai"
            },
            {
              "locationLevel2": "Asia/India",
              "locationLevel3": "Asia/India/Delhi;Asia/India/Mumbai"
            },
            {
              "locationLevel2": "North America/Mexico",
              "locationLevel3": "North America/Mexico/Mexico City"
            },
            {
              "locationLevel2": "Africa/Nigeria",
              "locationLevel3": "Africa/Nigeria/Abuja"
            },
            {
              "locationLevel2": "North America/USA",
              "locationLevel3": "North America/USA/Detroit;North America/USA/Michigan"
            },
            {
              "languages": "French"
            },
            {
              "languages": "English"
            },
            {
              "languages": "Spanish"
            },
            {
              "level1": "Business Process Teams 2",
              "level2": "Finance Team 2;HR Team 2;Sales and Marketing Team 2"
            },
            {
              "level1": "Executive Leadership 2",
              "level2": "Functional Leadership 2"
            },
            {
              "level1": "IT Department 2",
              "level2": "IT Leadership 2"
            },
            {
              "level1": "Project Management 2",
              "level2": "Project Leadership 2"
            },
            {
              "level1": "SAP Steering Committee 2",
              "level2": "Steering Leadership 2"
            },
            {
              "level2": "Finance Team 2",
              "level3": "Financial Analysts pool 2"
            },
            {
              "level2": "Functional Leadership 2",
              "level3": "Chief Information Officee 2"
            },
            {
              "level2": "HR Team 2",
              "level3": "HR Director's Office 2"
            },
            {
              "level2": "IT Leadership 2",
              "level3": "Database Administrators Office 2;IT Director's Office 2;Network Administrators office 2;System Administrators Office 2"
            },
            {
              "level2": "Project Leadership 2",
              "level3": "Quality Assurance Office 2"
            },
            {
              "level2": "Sales and Marketing Team 2",
              "level3": "Sales Director's Office 2"
            },
            {
              "level2": "Steering Leadership 2",
              "level3": "Steering Committee Chair Office 2"
            },
            {
              "level3": "Chief Information Officee 2",
              "level4": "CIO"
            },
            {
              "level3": "Database Administrators Office 2",
              "level4": "Database Admin"
            },
            {
              "level3": "Financial Analysts pool 2",
              "level4": "Financial analysts"
            },
            {
              "level3": "HR Director's Office 2",
              "level4": "test_level04_client;test_level04_client1;test_level04_client2"
            },
            {
              "level3": "IT Director's Office 2",
              "level4": "IT Director"
            },
            {
              "level3": "Network Administrators office 2",
              "level4": "Network Admin"
            },
            {
              "level3": "Quality Assurance Office 2",
              "level4": "QA Officer"
            },
            {
              "level3": "Sales Director's Office 2",
              "level4": "Sales Director"
            },
            {
              "level3": "Steering Committee Chair Office 2",
              "level4": "Steering Chair"
            },
            {
              "level3": "System Administrators Office 2",
              "level4": "System Admin"
            },
            {
              "persona": "a",
              "level4": "test_level04_client1"
            },
            {
              "persona": "abc",
              "level4": "Project team lead"
            },
            {
              "persona": "Data Team",
              "level4": "Financial analysts"
            },
            {
              "persona": "IT Team",
              "level4": "Database Admin;IT Director;Network Admin;QA Officer"
            },
            {
              "persona": "PersonaEs1",
              "level4": "test_level04_client"
            },
            {
              "persona": "PersonaEs2",
              "level4": "test_level04_client"
            },
            {
              "persona": "Process",
              "level4": "CIO;Sales Director;Steering Chair"
            },
            {
              "persona": "Security",
              "level4": "System Admin"
            },
            {
              "changeImpacts": "test CI8"
            },
            {
              "changeImpacts": "abc"
            },
            {
              "changeImpacts": "Employee Feedback Mechanism"
            },
            {
              "changeImpacts": "Manufacturing Staff Onboarding"
            },
            {
              "changeImpacts": "test CI5"
            },
            {
              "changeImpacts": "Supply Chain Efficiency"
            },
            {
              "changeImpacts": "Direct to Customer Enablement"
            },
            {
              "changeImpacts": "ani22"
            },
            {
              "changeImpacts": "Machine Operations Improvement"
            },
            {
              "changeImpacts": "test CI"
            },
            {
              "changeImpacts": "test CI6"
            },
            {
              "changeImpacts": "Manufacturing Planning"
            },
            {
              "changeImpacts": "Diversity and Inclusion Training"
            },
            {
              "changeImpacts": "Warehouse Budgeting Program"
            },
            {
              "changeImpacts": "test CI2"
            },
            {
              "changeImpacts": "ani17"
            },
            {
              "changeImpacts": "Transportation Budgeting Program"
            },
            {
              "changeImpacts": "Procurement Cycle Time"
            },
            {
              "changeImpacts": "Procurement Budgeting Program"
            },
            {
              "changeImpacts": "Knowledge Transfer Processes"
            },
            {
              "changeImpacts": "Quality Management Initiatives"
            },
            {
              "changeImpacts": "test CI7"
            },
            {
              "changeImpacts": "Cross-Functional Training"
            },
            {
              "changeImpacts": "Allocation Module"
            },
            {
              "changeImpacts": "test CI3"
            },
            {
              "changeImpacts": "ani21"
            },
            {
              "changeImpacts": "ani19"
            },
            {
              "changeImpacts": "Warehouse Employees Training"
            },
            {
              "changeImpacts": "Continuous Learning Initiatives"
            },
            {
              "changeImpacts": "Employee Recognition Platforms"
            },
            {
              "changeImpacts": "Supply Chain Knowledge Transfer Processes"
            },
            {
              "changeImpacts": "Warehouse Operations Sessions"
            },
            {
              "changeImpacts": "test CI4"
            },
            {
              "changeImpacts": "ani23"
            },
            {
              "changeImpacts": "ani20"
            },
            {
              "changeImpacts": "Strategic Sourcing Sessions"
            },
            {
              "changeImpacts": "Replenishment Module"
            },
            {
              "changeImpacts": "External Logistics Partner Onboarding"
            },
            {
              "changeImpacts": "Employee safety Sessions"
            },
            {
              "changeImpacts": "Mentorship Programs"
            },
            {
              "changeImpacts": "Production Planning Staff Onboarding"
            },
            {
              "changeImpacts": "Leadership Development Programs"
            },
            {
              "changeImpacts": "Micah CI May 03"
            },
            {
              "changeImpacts": "Logistics and Transport Improvement Initiatives"
            },
            {
              "changeImpacts": "test CI1"
            },
            {
              "changeImpacts": "Employee Satisfaction Surveys"
            },
            {
              "channels": "Virtual Event"
            },
            {
              "channels": "Email"
            },
            {
              "channels": "In-person Event"
            },
            {
              "channels": "Site Upload / Posting"
            },
            {
              "contentType": "1:1 Meeting"
            },
            {
              "contentType": "Audio"
            },
            {
              "contentType": "Small Group Meeting"
            },
            {
              "contentType": "FAQs / Job Aid"
            },
            {
              "contentType": "Newsletter"
            },
            {
              "contentType": "Video"
            },
            {
              "contentType": "Article"
            },
            {
              "contentType": "Townhall"
            },
            {
              "contentType": "Announcement"
            },
            {
              "contentType": "Other"
            },
            {
              "contentType": "Presentation"
            },
            {
              "projectDependencies": "Digital Assistant-SC"
            },
            {
              "projectDependencies": "projectTest"
            },
            {
              "projectDependencies": "projectTest1711978432216.0483"
            },
            {
              "projectDependencies": "Project Draft 1710835950782"
            },
            {
              "projectDependencies": "Digital Assistant-Finance"
            },
            {
              "businessProcessLevel1": "Finance",
              "businessProcessLevel2": "Finance/Budgeting"
            },
            {
              "businessProcessLevel1": "HR",
              "businessProcessLevel2": "HR/Recruitment"
            },
            {
              "businessProcessLevel1": "Logistics",
              "businessProcessLevel2": "Logistics/Inventory Management"
            },
            {
              "businessProcessLevel1": "Procurement",
              "businessProcessLevel2": "Procurement/Purchase Planning"
            },
            {
              "businessProcessLevel1": "Supply Chain",
              "businessProcessLevel2": "Supply Chain/Supplier Management"
            },
            {
              "businessProcessLevel2": "Finance/Budgeting",
              "businessProcessLevel3": "Finance/Budgeting/Annual Budget;Finance/Budgeting/Budget Variances"
            },
            {
              "businessProcessLevel2": "Logistics/Inventory Management",
              "businessProcessLevel3": "Logistics/Inventory Management/Inventory Audits;Logistics/Inventory Management/Inventory Control Systems;Logistics/Inventory Management/Manage Stock Levels"
            },
            {
              "businessProcessLevel2": "Procurement/Purchase Planning",
              "businessProcessLevel3": "Procurement/Purchase Planning/Forecast Demand;Procurement/Purchase Planning/Procurement Budget;Procurement/Purchase Planning/Procurement Schedule"
            },
            {
              "businessProcessLevel2": "HR/Recruitment",
              "businessProcessLevel3": "HR/Recruitment/Job Openings;HR/Recruitment/Requirements;HR/Recruitment/Screen Applicants"
            },
            {
              "businessProcessLevel2": "Supply Chain/Supplier Management",
              "businessProcessLevel3": "Supply Chain/Supplier Management/Contracts;Supply Chain/Supplier Management/Potential Suppliers;Supply Chain/Supplier Management/Supplier Performance"
            },
            {
              "level04Location": "CIO",
              "level04Location1": "North America",
              "level04Locations2": "North America/Canada;North America/Mexico;North America/USA",
              "level04Locations3": "North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan"
            },
            {
              "level04Location": "Database Admin",
              "level04Location1": "Asia",
              "level04Locations2": "Asia/China;Asia/India",
              "level04Locations3": "Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai"
            },
            {
              "level04Location": "Financial analysts",
              "level04Location1": "Africa",
              "level04Locations2": "Africa/Nigeria",
              "level04Locations3": "Africa/Nigeria/Abuja"
            },
            {
              "level04Location": "IT Director",
              "level04Location1": "Asia",
              "level04Locations2": "Asia/China;Asia/India",
              "level04Locations3": "Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai"
            },
            {
              "level04Location": "Network Admin",
              "level04Location1": "North America",
              "level04Locations2": "North America/Canada;North America/Mexico;North America/USA",
              "level04Locations3": "North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan"
            },
            {
              "level04Location": "Project team lead",
              "level04Location1": "North America",
              "level04Locations2": null,
              "level04Locations3": null
            },
            {
              "level04Location": "QA Officer",
              "level04Location1": "Asia",
              "level04Locations2": "Asia/China;Asia/India",
              "level04Locations3": "Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai"
            },
            {
              "level04Location": "Sales Director",
              "level04Location1": "North America",
              "level04Locations2": "North America/Canada;North America/Mexico;North America/USA",
              "level04Locations3": "North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan"
            },
            {
              "level04Location": "Steering Chair",
              "level04Location1": "Africa",
              "level04Locations2": "Africa/Nigeria",
              "level04Locations3": "Africa/Nigeria/Abuja"
            },
            {
              "level04Location": "System Admin",
              "level04Location1": "Asia",
              "level04Locations2": "Asia/China;Asia/India",
              "level04Locations3": "Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai"
            },
            {
              "level04Location": "test_level04_client",
              "level04Location1": "Asia",
              "level04Locations2": "Asia/India",
              "level04Locations3": "Asia/India/Delhi"
            },
            {
              "level04Location": "test_level04_client1",
              "level04Location1": "Asia",
              "level04Locations2": "Asia/India",
              "level04Locations3": "Asia/India/Delhi"
            },
            {
              "level04Location": "test_level04_client2",
              "level04Location1": "Asia",
              "level04Locations2": "Asia/India",
              "level04Locations3": "Asia/India/Delhi"
            },
            {
              "level04Location": "updated_test_level4",
              "level04Location1": "North America",
              "level04Locations2": null,
              "level04Locations3": null
            },
            {
              "level4locationLevel2": "Canada;Mexico;USA"
            },
            {
              "level4locationLevel2": "China;India"
            },
            {
              "level4locationLevel2": "Nigeria"
            },
            {
              "level4locationLevel2": "China;India"
            },
            {
              "level4locationLevel2": "Canada;Mexico;USA"
            },
            {
              "level4locationLevel2": "China;India"
            },
            {
              "level4locationLevel2": "Canada;Mexico;USA"
            },
            {
              "level4locationLevel2": "Nigeria"
            },
            {
              "level4locationLevel2": "China;India"
            },
            {
              "level4locationLevel2": "India"
            },
            {
              "level4locationLevel2": "India"
            },
            {
              "level4locationLevel2": "India"
            },
            {
              "level4locationLevel3": "Detroit;Mexico City;Michigan;Ontario"
            },
            {
              "level4locationLevel3": "Beijing;Delhi;Mumbai;Shanghai"
            },
            {
              "level4locationLevel3": "Abuja"
            },
            {
              "level4locationLevel3": "Beijing;Delhi;Mumbai;Shanghai"
            },
            {
              "level4locationLevel3": "Detroit;Mexico City;Michigan;Ontario"
            },
            {
              "level4locationLevel3": "Beijing;Delhi;Mumbai;Shanghai"
            },
            {
              "level4locationLevel3": "Detroit;Mexico City;Michigan;Ontario"
            },
            {
              "level4locationLevel3": "Abuja"
            },
            {
              "level4locationLevel3": "Beijing;Delhi;Mumbai;Shanghai"
            },
            {
              "level4locationLevel3": "Delhi"
            },
            {
              "level4locationLevel3": "Delhi"
            },
            {
              "level4locationLevel3": "Delhi"
            },
            {
              "level04Name": "CIO"
            },
            {
              "level04Name": "Database Admin"
            },
            {
              "level04Name": "Financial analysts"
            },
            {
              "level04Name": "IT Director"
            },
            {
              "level04Name": "Network Admin"
            },
            {
              "level04Name": "Project team lead"
            },
            {
              "level04Name": "QA Officer"
            },
            {
              "level04Name": "Sales Director"
            },
            {
              "level04Name": "Steering Chair"
            },
            {
              "level04Name": "System Admin"
            },
            {
              "level04Name": "test_level04_client"
            },
            {
              "level04Name": "test_level04_client1"
            },
            {
              "level04Name": "test_level04_client2"
            },
            {
              "level04Name": "updated_test_level4"
            },
            {
              "level3List": "Accounting 2"
            },
            {
              "level3List": "CC1"
            },
            {
              "level3List": "Change Management Office 2"
            },
            {
              "level3List": "Chief Executive Officer Office 2"
            },
            {
              "level3List": "Chief Financial Office 2"
            },
            {
              "level3List": "Chief Information Office 2"
            },
            {
              "level3List": "Chief Information Officee 2"
            },
            {
              "level3List": "Chief Operations Office 2"
            },
            {
              "level3List": "Chief Technology Office 2"
            },
            {
              "level3List": "Database Administrators Office 2"
            },
            {
              "level3List": "Finance Director office 2"
            },
            {
              "level3List": "Finance Executive Office 2"
            },
            {
              "level3List": "Financial Analysts pool 2"
            },
            {
              "level3List": "Frontline Employees Board 2"
            },
            {
              "level3List": "Helpdesk 2"
            },
            {
              "level3List": "HR Director's Office 2"
            },
            {
              "level3List": "HR Managers Pool 2"
            },
            {
              "level3List": "IT Director's Office 2"
            },
            {
              "level3List": "IT Executive Office 2"
            },
            {
              "level3List": "Marketing Director Office 2"
            },
            {
              "level3List": "Network Administrators office 2"
            },
            {
              "level3List": "Operations Director Office 2"
            },
            {
              "level3List": "Operations Managers Board 2"
            },
            {
              "level3List": "Project Coordinator 2"
            },
            {
              "level3List": "Project Manager Office 2"
            },
            {
              "level3List": "Project Sponsor Office 2"
            },
            {
              "level3List": "Quality Assurance Office 2"
            },
            {
              "level3List": "Sales Director's Office 2"
            },
            {
              "level3List": "Sales Office 2"
            },
            {
              "level3List": "Security 2"
            },
            {
              "level3List": "Steering Committee Chair Office 2"
            },
            {
              "level3List": "System Administrators Office 2"
            },
            {
              "level3List": "Trainers Office 2"
            },
            {
              "level3List": "Training Office 2"
            }
          ],
          207
        ]}
    it("success scenario with data", async () => {
      callStoredProcedureMsSQL.mockResolvedValue(mockRes);
        const result= await getReferenceData('70455f40-9b26-4705-a189-0218e6051730','90455f40-9b26-4705-a189-0218e6051730','PROJECT',mockContext)
        expect(result).toHaveProperty("workStream");
    });
    it("success scenario with no data", async () => {
      callStoredProcedureMsSQL.mockResolvedValue({ recordsets: [[]] });
        const result= await getReferenceData('70455f40-9b26-4705-a189-0218e6051730','90455f40-9b26-4705-a189-0218e6051730','PROJECT',mockContext)
        expect(result).toHaveProperty("workStream");
    });

    it("Error scenario- sp failed, internal error", async () => {
      callStoredProcedureMsSQL.mockResolvedValue({
        recordsets: [
            [
                { "error": "[{\"status\":500, \"message\":\"internal error\"}]" }
            ]
        ]
    });
          await expect (getReferenceData('70455f40-9b26-4705-a189-0218e6051730','90455f40-9b26-4705-a189-0218e6051730','PROJECT',mockContext))
          .rejects.toThrow(InternalError);
    });

    it("Error scenario- sp failed, custom error", async () => {
      callStoredProcedureMsSQL.mockResolvedValue({
        recordsets: [
            [
                { "error": "[{\"status\":400, \"message\":\"internal error\"}]" }
            ]
        ]
    });
          await expect (getReferenceData('70455f40-9b26-4705-a189-0218e6051730','90455f40-9b26-4705-a189-0218e6051730','PROJECT',mockContext))
          .rejects.toThrow(CustomError);
    });
});