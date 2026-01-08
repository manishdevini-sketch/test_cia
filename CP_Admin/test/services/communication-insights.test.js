// ✅ Mocks - placed first so Jest applies them before anything is imported

// Full block for the real database connection
jest.mock("../../config/database", () => ({
  query: jest.fn(),
  QueryTypes: {
    SELECT: 'select',
    RAW: 'raw'
  }
}));

// Optional: If your project directly imports mockSequelize, also mock it
jest.mock("../../config/mockSequelize", () => ({
  query: jest.fn(),
  QueryTypes: {
    SELECT: 'select',
    RAW: 'raw'
  }
}));

// Mock the entire @cp/common dependency
jest.mock('@cp/common', () => {
  const actual = jest.requireActual('@cp/common');
  return {
    ...actual,
    callStoredProcedure: jest.fn(),
    webjobAppInsightLogger: { trackTrace: jest.fn() },
    fatigueCommLogic: jest.fn(),
    mostDelayedCommLogic: jest.fn(),
    priorityEngagementLogic: jest.fn(),
    fatigueCommLogicV2: jest.fn(),
    completedCommunicationLogic: jest.fn(),
    stringify: (val) => JSON.stringify(val)
  };
});

// ✅ Imports AFTER mocks
const {
  getFatigueCommunicationV2,
  getMostDelayedCommunicationV2,
  getpriorityEngagementCommunicationV2,
  getFatigueCommunicationV3,
  getCompletedCommunication,
  getDelayedCommunication,
  getUpcomingCommunication,
} = require("../../services/insights");

const sequelize = require("../../config/database"); // ← using the now-mocked version
const { callStoredProcedure, fatigueCommLogic, mostDelayedCommLogic, priorityEngagementLogic, fatigueCommLogicV2, completedCommunicationLogic } = require('@cp/common');

const constant = require("../../config/constant");
const mockCtx = { roles: [], userInfoUId: 'abc' };

describe("services/insights.js", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getFatigueCommunicationV2", () => {
    it("should return highest fatigue group", async () => {
      callStoredProcedure.mockResolvedValue([[{ fake: "data" }]]);
      fatigueCommLogic.mockResolvedValue({
        highestFatigue: { stakeholderGroupId: "123", stakeholderGroupName: "CEO" }
      });

      const res = await getFatigueCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toEqual({ id: "123", name: "CEO" });
    });

    it("should return null on empty result", async () => {
      callStoredProcedure.mockResolvedValue([[]]);
      const res = await getFatigueCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toBeNull();
    });

    it("should return null on invalid fatigue response", async () => {
      callStoredProcedure.mockResolvedValue([[{ fake: "data" }]]);
      fatigueCommLogic.mockResolvedValue({ highestFatigue: {} });
      const res = await getFatigueCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toBeNull();
    });
  });

  describe("getMostDelayedCommunicationV2", () => {
    it("should return mapped delayed communication", async () => {
      const rawData = [
        {
          CommunicationID: "abc",
          Title: "Test",
          DaysOverDue: 100,
          projectId: "proj1"
        }
      ];
      callStoredProcedure.mockResolvedValue([rawData]);
      mostDelayedCommLogic.mockResolvedValue([
        {
          CommunicationID: "abc",
          Title: "Test",
          DaysOverDue: 100
        }
      ]);

      const result = await getMostDelayedCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(result).toEqual([{
        id: "abc",
        name: "Test",
        daysOverDue: 100,
        projectId: "proj1"
      }]);
    });

    it("should return null on empty result", async () => {
      callStoredProcedure.mockResolvedValue([[]]);
      const res = await getMostDelayedCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toBeNull();
    });

    it("should return null if logic returns null", async () => {
      callStoredProcedure.mockResolvedValue([[{ test: "data" }]]);
      mostDelayedCommLogic.mockResolvedValue(null);
      const res = await getMostDelayedCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toBeNull();
    });
  });

  describe("getpriorityEngagementCommunicationV2", () => {
    it("should return formatted priority result", async () => {
      const resultSet = [
        {
          CommunicationID: "cid1",
          Title: "Comm1",
          projectId: "proj1"
        },
        {
          CommunicationID: "cid1",
          Title: "Comm1",
          projectId: "proj1"
        }
      ];
      callStoredProcedure.mockResolvedValue([resultSet]);
      priorityEngagementLogic.mockResolvedValue([
        { CommunicationID: "cid1", Title: "Comm1", StakeholderID: ["abc"] }
      ]);

      const result = await getpriorityEngagementCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(result).toEqual({
        id: "cid1",
        name: "Comm1",
        projectId: "proj1"
      });
    });

    it("should return null if empty result", async () => {
      callStoredProcedure.mockResolvedValue([[]]);
      const res = await getpriorityEngagementCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toBeNull();
    });

    it("should return null if logic returns null", async () => {
      callStoredProcedure.mockResolvedValue([[{ a: 1 }]]);
      priorityEngagementLogic.mockResolvedValue(null);
      const res = await getpriorityEngagementCommunicationV2("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toBeNull();
    });
  });

  describe("getFatigueCommunicationV3", () => {
    it("should return highest fatigue from v3", async () => {
      callStoredProcedure.mockResolvedValue([[{ mock: "data" }]]);
      fatigueCommLogicV2.mockResolvedValue({
        highestFatigue: { id: "shg1", name: "Finance" }
      });

      const res = await getFatigueCommunicationV3("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toEqual({ id: "shg1", name: "Finance" });
    });

    it("should return null on empty result", async () => {
      callStoredProcedure.mockResolvedValue([[]]);
      const res = await getFatigueCommunicationV3("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toBeNull();
    });

    it("should return null on null fatigue logic result", async () => {
      callStoredProcedure.mockResolvedValue([[{ a: 1 }]]);
      fatigueCommLogicV2.mockResolvedValue(null);
      const res = await getFatigueCommunicationV3("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(res).toBeNull();
    });
  });

  describe("getCompletedCommunication", () => {
    it("should return count and data", async () => {
      const mockResult = [{ a: 1 }, { b: 2 }];
      callStoredProcedure.mockResolvedValue([mockResult]);
      completedCommunicationLogic.mockResolvedValue(["data"]);

      const result = await getCompletedCommunication("id", constant.levels.PROGRAM, sequelize, 30, mockCtx);
      expect(result).toEqual({ communicationCount: 2, data: ["data"] });
    });

    it("should return null if result is empty", async () => {
      callStoredProcedure.mockResolvedValue([[]]);
      const result = await getCompletedCommunication("id", constant.levels.PROGRAM, sequelize, 30, mockCtx);
      expect(result).toBeNull();
    });

    it("should return null if logic returns null", async () => {
      callStoredProcedure.mockResolvedValue([[{ test: 1 }]]);
      completedCommunicationLogic.mockResolvedValue(null);
      const result = await getCompletedCommunication("id", constant.levels.PROGRAM, sequelize, 30, mockCtx);
      expect(result).toBeNull();
    });
  });

  describe("getDelayedCommunication", () => {
    it("should return count and data", async () => {
      sequelize.query.mockResolvedValue([{ a: 1 }, { b: 2 }]);
      completedCommunicationLogic.mockResolvedValue(["data"]);
      const result = await getDelayedCommunication("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(result).toEqual({ communicationCount: 2, data: ["data"] });
    });

    it("should return null on empty", async () => {
      sequelize.query.mockResolvedValue([]);
      const result = await getDelayedCommunication("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(result).toBeNull();
    });

    it("should return null if logic returns null", async () => {
      sequelize.query.mockResolvedValue([{ a: 1 }]);
      completedCommunicationLogic.mockResolvedValue(null);
      const result = await getDelayedCommunication("id", constant.levels.PROGRAM, sequelize, mockCtx);
      expect(result).toBeNull();
    });
  });

  describe("getUpcomingCommunication", () => {
    it("should return upcoming comms", async () => {
      sequelize.query.mockResolvedValue([{ a: 1 }, { b: 2 }]);
      completedCommunicationLogic.mockResolvedValue(["data"]);
      const result = await getUpcomingCommunication("id", constant.levels.PROGRAM, sequelize, 30, mockCtx);
      expect(result).toEqual({ communicationCount: 2, data: ["data"] });
    });

    it("should return null on empty", async () => {
      sequelize.query.mockResolvedValue([]);
      const result = await getUpcomingCommunication("id", constant.levels.PROGRAM, sequelize, 30, mockCtx);
      expect(result).toBeNull();
    });

    it("should return null if logic fails", async () => {
      sequelize.query.mockResolvedValue([{ test: 1 }]);
      completedCommunicationLogic.mockResolvedValue(null);
      const result = await getUpcomingCommunication("id", constant.levels.PROGRAM, sequelize, 30, mockCtx);
      expect(result).toBeNull();
    });
  });
});
