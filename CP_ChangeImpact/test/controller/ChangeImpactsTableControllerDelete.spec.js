jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
}));


jest.mock("../../config/database", () => ({
  query: jest.fn(),
  QueryTypes: { RAW: "RAW" },
}));

const mssqlDB = require("../../config/mssqldatabase");

const {
  deleteCITableRecord,
} = require("../../controller/ChangeImpactsTableController");

describe("deleteCITableRecord", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario", async () => {
    const mockCiResult = [{ id: "68E8B01B-B38E-4E1D-AC7F-04DE6D7F2A79" }];
    
    mssqlDB.executeQuery.mockResolvedValueOnce(mockCiResult);
    mssqlDB.executeQuery.mockResolvedValueOnce([]); 

    const result = await deleteCITableRecord(["68E8B01B-B38E-4E1D-AC7F-04DE6D7F2A79"]);

    expect(result).not.toHaveLength(0);
    expect(result).toEqual(["68E8B01B-B38E-4E1D-AC7F-04DE6D7F2A79"]);
    expect(mssqlDB.executeQuery).toHaveBeenCalledTimes(2); 
  });

  it("Id not found scenario", async () => {
    mssqlDB.executeQuery.mockResolvedValueOnce([]); 

    const result = await deleteCITableRecord(["91455F40-9B26-4705-A189-0218E6051730"]);

    expect(result).toBeNull();
  });

  it("Catch Block error handling", async () => {
    mssqlDB.executeQuery.mockRejectedValue(new Error("Database error"));

    await expect(
      deleteCITableRecord("BFB0E522-BDD3-4264-B9B5-0E031D43A31B")
    ).rejects.toThrow(Error);
  });
});
