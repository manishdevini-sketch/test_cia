jest.mock("../../config/mssqldatabase", () => ({
    executeQuery: jest.fn(),
  }));
  const { CustomError } = require("@cp/common");
  const { executeQuery } = require("../../config/mssqldatabase");
  const {
    getCommunicationRecommendationRibbonWidgetData,
  } = require("../../controller/RecommendationRibbonController");
  
  const communicationRibbon = [
    { title: "Active stakeholders engagement" },
    { title: "Adoption tools" },
    { title: "Advisory panel" },
    { title: "Advocates / Change Network" },
    { title: "Awareness campaign" },
    { title: "Back-up planning" },
    { title: "Capstone Celebration" },
    { title: "Case for change workshop" },
    { title: "Change community" },
    { title: "Communication Ambassadors" },
    { title: "Connected Leadership" },
    { title: "Contingency planning" },
    { title: "Crisis communication" },
    { title: "Day-in-the-life" },
    { title: "Dedicated change forums" },
    { title: "Demo sessions" },
    { title: "Digital Adoption Platforms" },
    { title: "Engagement campaign" },
    { title: "Feedback gathering" },
    { title: "Feedback sharing" },
    { title: "Focus group" },
    { title: "Future experience visual" },
    { title: "Future technology roadmap" },
    { title: "Gamified experience" },
    { title: "Hackathon" },
    { title: "Helpline" },
    { title: "Impact risk monitoring" },
    { title: "In-person event" },
    { title: "Internal communication channels" },
    { title: "Job aid" },
    { title: "Key leadership updates" },
    { title: "Leadership alignment" },
    { title: "Leadership campaign" },
    { title: "Leadership Messaging" },
    { title: "Learning Map" },
    { title: "Lessons learned" },
    { title: "Newsletter" },
    { title: "Office hours" },
    { title: "Peer-to-peer sharing" },
    { title: "Process map" },
    { title: "Process mapping workshop" },
    { title: "Process walkthrough" },
    { title: "Progress review" },
    { title: "Recognition program" },
    { title: "Regular leadership connects" },
    { title: "Risk mitigation workshop" },
    { title: "Roadshow" },
    { title: "Simulation" },
    { title: "Stakeholders shaping interventions" },
    { title: "Storytelling" },
    { title: "Support mechanisms" },
    { title: "Technology tips and tricks" },
    { title: "Testing" },
    { title: "Toolkits" },
    { title: "Townhall" },
    { title: "Transformation Lab" },
    { title: "Tutorial" },
    { title: "Watercooler Dialogue" },
    { title: "WIIFM messaging" },
  ];
  
  describe("RecommendationRibbonController", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it("Success Scenario - RibbonLevel - Low", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 0, InfluenceHighPercentage: 0 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 0,
              PerceptionNegativeCountPercentage: 33.33,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 0, ImpactRiskHighPercentage: 0 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 3,
              CiScoreProcessWeightedAvg: 7,
              CiScoreTechnologyWeightedAvg: 7,
            },
          ];
        }
      });
  
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      const d = result.filter((i) => i && i);
      expect(d[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Adoption tools", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 0, InfluenceHighPercentage: 0 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 0,
              PerceptionNegativeCountPercentage: 33.33,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 0, ImpactRiskHighPercentage: 0 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 8,
              CiScoreProcessWeightedAvg: 7,
              CiScoreTechnologyWeightedAvg: 7,
            },
          ];
        }
      });
  
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Leadership campaign", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 60, InfluenceHighPercentage: 30 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 60,
              PerceptionNegativeCountPercentage: 10,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 70, ImpactRiskHighPercentage: 13 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 1,
              CiScoreProcessWeightedAvg: 6,
              CiScoreTechnologyWeightedAvg: 6,
            },
          ];
        }
      });
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      const d = result.filter((i) => i && i);
      expect(d[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Crisis communication", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 60, InfluenceHighPercentage: 30 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 60,
              PerceptionNegativeCountPercentage: 10,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 70, ImpactRiskHighPercentage: 20 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 8,
              CiScoreProcessWeightedAvg: 4,
              CiScoreTechnologyWeightedAvg: 4,
            },
          ];
        }
      });
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      const d = result.filter((i) => i && i);
      expect(d[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Digital Adoption Platforms", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 0, InfluenceHighPercentage: 0 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 0,
              PerceptionNegativeCountPercentage: 33.33,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 0, ImpactRiskHighPercentage: 0 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 6,
              CiScoreProcessWeightedAvg: 7,
              CiScoreTechnologyWeightedAvg: 7,
            },
          ];
        }
      });
  
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      const d = result.filter((i) => i && i);
      expect(d[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Helpline", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 0, InfluenceHighPercentage: 0 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 0,
              PerceptionNegativeCountPercentage: 33.33,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 0, ImpactRiskHighPercentage: 30 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 6,
              CiScoreProcessWeightedAvg: 7,
              CiScoreTechnologyWeightedAvg: 7,
            },
          ];
        }
      });
  
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Internal communication channels", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 0, InfluenceHighPercentage: 0 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 0,
              PerceptionNegativeCountPercentage: 33.33,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 0, ImpactRiskHighPercentage: 30 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 1,
              CiScoreProcessWeightedAvg: 7,
              CiScoreTechnologyWeightedAvg: 7,
            },
          ];
        }
      });
  
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Communication Ambassadors", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 60, InfluenceHighPercentage: 30 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 70,
              PerceptionNegativeCountPercentage: 10,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 70, ImpactRiskHighPercentage: 13 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 8,
              CiScoreProcessWeightedAvg: 4,
              CiScoreTechnologyWeightedAvg: 4,
            },
          ];
        }
      });
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Medium", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 30, InfluenceHighPercentage: 30 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 70,
              PerceptionNegativeCountPercentage: 10,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 70, ImpactRiskHighPercentage: 20 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 6,
              CiScoreProcessWeightedAvg: 8,
              CiScoreTechnologyWeightedAvg: 8,
            },
          ];
        }
      });
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - VeryLow", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 30, InfluenceHighPercentage: 30 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 70,
              PerceptionNegativeCountPercentage: 10,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 70, ImpactRiskHighPercentage: 20 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 1,
              CiScoreProcessWeightedAvg: 1,
              CiScoreTechnologyWeightedAvg: 1,
            },
          ];
        }
      });
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - RibbonLevel - Leadership alignment", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return communicationRibbon;
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [
            { InfluenceHighMediumPercentage: 30, InfluenceHighPercentage: 30 },
          ];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [
            {
              PerceptionPositiveCountPercentage: 70,
              PerceptionNegativeCountPercentage: 10,
            },
          ];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [{ ImpactRiskLowPercentage: 70, ImpactRiskHighPercentage: 20 }];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [
            {
              CiScoreForPpt: 8,
              CiScoreProcessWeightedAvg: 2.5,
              CiScoreTechnologyWeightedAvg: 2.5,
            },
          ];
        }
      });
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result[0]).toHaveProperty("title");
    });
  
    it("Success Scenario - Empty result", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return []; // Return an empty array when no ribbon data is found
        } else if (query.includes("[usp_getrecommendationribboninfluence]")) {
          return [];
        } else if (query.includes("[usp_getrecommendationribbonperception]")) {
          return [];
        } else if (query.includes("[usp_getrecommendationribbonimpactrisk]")) {
          return [];
        } else if (query.includes("[usp_getrecommendationribbonciscore]")) {
          return [];
        }
      });
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result).toBe(null);
    });
  
    it("Catch Block error handling - Custom Error", async () => {
      executeQuery.mockImplementation((query) => {
        if (query.includes("SELECT * FROM Project")) {
          return [{ ProjectUId: "A6D9F80F-5D83-48D7-8549-5A4C741BECEA" }];
        } else if (
          query.includes("SELECT CommunicationRecommendationRibbonUId")
        ) {
          return [];
        }
      });
      const result = await getCommunicationRecommendationRibbonWidgetData(
        "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
        "test@accenture.com"
      );
      expect(result).toBe(null);
    });
  
    it("Catch Block error handling", async () => {
      executeQuery.mockRejectedValue(new Error());
      await expect(
        getCommunicationRecommendationRibbonWidgetData(
          "A6D9F80F-5D83-48D7-8549-5A4C741BECEA",
          "test@accenture.com"
        )
      ).rejects.toThrow(Error);
    });
  });
  