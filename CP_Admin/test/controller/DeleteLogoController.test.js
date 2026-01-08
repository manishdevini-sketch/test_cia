const { deleteLogo } = require("../../controller/DeleteLogoController");
const { CustomError } = require("@cp/common");
const { executeQuery } = require("../../config/mssqldatabase");

jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
}));

describe("DeleteLogoController test cases", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return success message when logo is deleted", async () => {
    const clientUId = "123e4567-e89b-12d3-a456-426614174000";
    executeQuery.mockResolvedValue({}); // mock DB success

    const result = await deleteLogo(clientUId);

    expect(executeQuery).toHaveBeenCalledWith(
      "UPDATE Client SET logo = NULL WHERE ClientUId = @ClientUId",
      [
        {
          name: "ClientUId",
          type: expect.anything(), // sql.UniqueIdentifier can't be accessed directly here
          value: clientUId,
        },
      ]
    );

    expect(result).toBe("Logo deleted successfully");
  });

  it("should throw CustomError on DB error", async () => {
    const clientUId = "123e4567-e89b-12d3-a456-426614174000";
    const mockError = new Error("Database failure");
    mockError.status = 500;
    executeQuery.mockRejectedValue(mockError);

    await expect(deleteLogo(clientUId)).rejects.toThrow(CustomError);
    await expect(deleteLogo(clientUId)).rejects.toMatchObject({
      message: "Database failure",
      status: 500,
    });
  });
 
});
