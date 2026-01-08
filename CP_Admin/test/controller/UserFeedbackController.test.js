const { getFeedbacks,createFeedback } = require("../../controller/UserFeedbackController");
const sequelize = require("../../config/database");

jest.mock("../../config/database", () => ({
  query: jest.fn(),
}));
  
describe("User FeedbackController - getFeedbacks", () => {
  it("should return modified feedbacks", async () => {
    const mockResults = [
      {
        UserFeedbackUId: "uuid-1",
        UserFeedbackId: 1,
        UserInfoUId: "user-123",
        ClientUId: "client-123",
        review: "great",
        feedback: "excellent",
        RowStatusUId: 1,
        CreatedBy: "admin",
        CreatedOn: "2024-01-01",
        ModifiedBy: "admin",
        ModifiedOn: "2024-01-02",
      },
    ];

    sequelize.query.mockResolvedValue(mockResults);

    const result = await getFeedbacks({ userInfoUId: "user-123" });

    expect(result).toEqual([
      {
        userFeedbackUId: "uuid-1",
        userFeedbackId: 1,
        userInfoUId: "user-123",
        clientUId: "client-123",
        review: "great",
        feedback: "excellent",
        rowStatusUId: 1,
        createdBy: "admin",
        createdOn: "2024-01-01",
        modifiedBy: "admin",
        modifiedOn: "2024-01-02",
      },
    ]);
  });

  it("should throw error on sequelize failure", async () => {
    sequelize.query.mockRejectedValue(new Error("DB Error"));

    await expect(getFeedbacks({ userInfoUId: "user-123" })).rejects.toThrow("DB Error");
  });



});

describe("User FeedbackController - createFeedback", () => {
  const mockContext = {};
  const mockBody = {
    clientId: "CLIENT-1234",
    UserInfoUId: "USER-5678",
    review: "Great job",
    feedback: "Very helpful",
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should call sequelize.query with correct payload", async () => {
    const mockResults = [{ success: true }];
    sequelize.query.mockResolvedValue(mockResults);

    const result = await createFeedback(mockBody, mockContext);

    expect(sequelize.query).toHaveBeenCalledWith(
      `EXEC [usp_insertUserFeedback] @jsonInput=:JsonArray`,
      {
        replacements: {
          JsonArray: JSON.stringify({
            ClientUId: "CLIENT-1234",
            UserInfoUId: "USER-5678",
            Review: "Great job",
            Feedback: "Very helpful",
          }),
        },
        type: expect.anything(), // QueryTypes.RAW is not visible here due to mocking
      }
    );
    expect(result).toEqual(mockResults);
  });

  it("should throw error if query fails", async () => {
    const error = new Error("DB failed");
    sequelize.query.mockRejectedValue(error);

    await expect(createFeedback(mockBody, mockContext)).rejects.toThrow("DB failed");
  });
});

