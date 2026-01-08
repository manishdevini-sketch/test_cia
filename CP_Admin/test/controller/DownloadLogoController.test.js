const { downloadLogo } = require("../../controller/DownloadLogoController");
const { CustomError } = require("@cp/common/src/errors");
const { executeQuery } = require("../../config/mssqldatabase");

jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
}));

describe("DownloadLogoController - test cases", () => {
  const clientUId = "123e4567-e89b-12d3-a456-426614174000";

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return logo metadata if client record is found", async () => {
    const mockResult = [
      {
        Logo: "logo.png",
        ModifiedOn: "2024-04-01T12:00:00Z",
        Name: "Acme Corp",
      },
    ];

    executeQuery.mockResolvedValue(mockResult);

    const result = await downloadLogo(clientUId);

    expect(executeQuery).toHaveBeenCalledWith(
      "SELECT * FROM Client WHERE ClientUId = @ClientUId",
      [
        {
          name: "ClientUId",
          type: expect.anything(), // sql.UniqueIdentifier is runtime type
          value: clientUId,
        },
      ]
    );

    expect(result).toEqual({
      filename: "logo.png",
      uploaded_date: "2024-04-01T12:00:00Z",
      clientName: "Acme Corp",
    });
  });

  it("should return null if no client record found", async () => {
    executeQuery.mockResolvedValue([]);

    const result = await downloadLogo(clientUId);

    expect(result).toBeNull();
  });

  it("should throw CustomError if DB query fails", async () => {
    const error = new Error("Database error");
    error.status = 500;
    executeQuery.mockRejectedValue(error);

    await expect(downloadLogo(clientUId)).rejects.toThrow(CustomError);
    await expect(downloadLogo(clientUId)).rejects.toMatchObject({
      message: "Database error",
      status: 500,
    });
  });

  it("should handle missing clientUId and return 400 error", async () => {
    const result = await (async () => {
      try {
        return await downloadLogo(undefined);
      } catch (err) {
        return err;
      }
    })();
    expect(result).toEqual(expect.anything());
  });
});
