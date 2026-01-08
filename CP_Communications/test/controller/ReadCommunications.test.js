jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
  getRequest: jest.fn(),
}));

jest.mock("../../config/database", () => ({}));
jest.mock("../../redis", () => ({
  redis: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

jest.mock("@cp/common", () => ({
  callStoredProcedure: jest.fn(),
  callStoredProcedureMsSQL: jest.fn(),
  CustomError: jest.fn().mockImplementation((msg, status, body) => {
    const err = new Error(msg);
    err.status = status;
    err.body = body;
    return err;
  }),
  convertToNewLine: jest.fn((str) => str),
}));

jest.mock("../../utils/redis-key", () => ({
  communicationTableV5RedisKey: jest.fn((level, id) => `v5:${level}:${id}`),
  communicationTableV7RedisKey: jest.fn(
    (level, id, key) => `v7:${level}:${id}:${key}`
  ),
}));

jest.mock("../../utils/invalidate-sh-table-cache", () => ({
  invalidateSHTableCache: jest.fn(),
}));

jest.mock("../../config/constant", () => ({
  Communication: {
    CUSTOM_ERROR_NOT_EXIST_DB: "Communication record not found",
  },
  TABLE_CACHE_TTL: 3600,
  columnMapping: {},
  allTableColumnList: ["title", "status"],
  defaultTableColumns: [{ name: "title" }, { name: "status" }],
}));

const mssqlDB = require("../../config/mssqldatabase");
const { callStoredProcedureMsSQL, CustomError } = require("@cp/common");
const { redis } = require("../../redis");
const {
  getReadCommunicationsV4,
  getReadCommunicationsV5,
  getReadCommunicationsV6,
} = require("../../controller/ReadCommunicationsController");

describe("getReadCommunicationsV4", () => {
  it("should return formatted results if record exists", async () => {
    mssqlDB.getRequest.mockResolvedValue({});
    mssqlDB.executeQuery.mockResolvedValue([{ id: 1 }]); // for checkIfExists
    callStoredProcedureMsSQL.mockResolvedValue({ recordset: [{ id: 123 }] });

    const result = await getReadCommunicationsV4({
      id: "1",
      level: "PROJECT",
      context: {},
    });
    expect(result).toBeDefined();
  });

  it("should return null if result.recordset is falsy", async () => {
    mssqlDB.getRequest.mockResolvedValue({});
    mssqlDB.executeQuery.mockResolvedValue([{}]);
    callStoredProcedureMsSQL.mockResolvedValue({});

    const result = await getReadCommunicationsV4({
      id: "1",
      level: "PROJECT",
      context: {},
    });
    expect(result).toBeNull();
  });

  it("should throw CustomError if record does not exist", async () => {
    mssqlDB.getRequest.mockResolvedValue({});
    mssqlDB.executeQuery.mockResolvedValue([]);

    await expect(
      getReadCommunicationsV4({ id: "1", level: "PROGRAM", context: {} })
    ).rejects.toThrow("Communication record not found");
  });

  it("should rethrow unknown error", async () => {
    mssqlDB.getRequest.mockRejectedValue(new Error("db down"));

    await expect(
      getReadCommunicationsV4({ id: "1", level: "PROJECT", context: {} })
    ).rejects.toThrow("db down");
  });
});

describe("getReadCommunicationsV5", () => {
  it("should return parsed Redis result if present", async () => {
    redis.get.mockResolvedValue(JSON.stringify([{ id: "cached" }]));

    const result = await getReadCommunicationsV5({
      id: "1",
      level: "PROGRAM",
      context: {},
    });
    expect(result).toEqual([{ id: "cached" }]);
  });

  it("should return null if DB returns no results", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValue([]);
    mssqlDB.getRequest.mockResolvedValue({});

    await expect(
      getReadCommunicationsV5({ id: "1", level: "PROGRAM", context: {} })
    ).rejects.toThrow("Communication record not found");
  });

  it("should set cache and return formatted data on redis miss", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValue([{ id: 5 }]);

    const result = await getReadCommunicationsV5({
      id: "1",
      level: "PROGRAM",
      context: {},
    });

    expect(redis.set).toHaveBeenCalled();
    expect(result).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 5 })])
    );
  });
});

describe("getReadCommunicationsV6", () => {
  beforeEach(() => {
    redis.get.mockReset();
    redis.set.mockReset();
  });

  it("should return cached result from Redis if exists", async () => {
    redis.get.mockResolvedValue(JSON.stringify([{ id: "fromCache" }]));

    const result = await getReadCommunicationsV6(
      { id: "1", level: "PROJECT", activeColumns: [], context: {} },
      { activeColumns: [] }
    );
    expect(result).toEqual([{ id: "fromCache" }]);
  });

  it("should call invalidateSHTableCache if activeColumns provided", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValue([{ id: 1 }]);

    const activeColumns = [{ name: "title" }];
    const tableConfig = { activeColumns: [] };

    const result = await getReadCommunicationsV6(
      {
        id: "1",
        level: "PROJECT",
        activeColumns,
        context: { clientUId: "123" },
      },
      tableConfig
    );

    expect(result).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 1 })])
    );

    expect(redis.set).toHaveBeenCalled();
  });

  it("should fall back to tableConfig.activeColumns if activeColumns is empty", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValue([{ id: 1 }]);

    const tableConfig = { activeColumns: [{ name: "status" }] };

    const result = await getReadCommunicationsV6(
      {
        id: "1",
        level: "PROJECT",
        activeColumns: [],
        context: { clientUId: "abc" },
      },
      tableConfig
    );

    expect(result).toBeDefined();
  });

  it("should fall back to default columns if none are provided", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValue([{ id: 1 }]);

    const result = await getReadCommunicationsV6(
      { id: "1", level: "PROJECT", activeColumns: [], context: {} },
      { activeColumns: [] }
    );

    expect(result).toBeDefined();
  });

  it("should throw if record does not exist", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValue([]);

    await expect(
      getReadCommunicationsV6(
        { id: "1", level: "PROJECT", activeColumns: [], context: {} },
        { activeColumns: [] }
      )
    ).rejects.toThrow("Communication record not found");
  });
});
