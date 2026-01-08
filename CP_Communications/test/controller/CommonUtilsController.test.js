const {API_ROLES} = require('@cp/common');
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize")
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});
const {
 getUserRole
} = require("../../controller/CommonUtilsController");

const mockContext = {
  roles: [
      API_ROLES.EnterpriseAdminEditor
  ],
  userInfoUId: 'myUserId',
}

describe("Test Case for CommonUtilsController Func", () => {
  it("Success Scenario - getUserRole", async () => {
    const mockResult = [[
      {
        roles: {
          role: "Enterprise Admin"
        }
      }
    ]]
    sequelize.query.mockResolvedValue(mockResult);
    let res = await getUserRole("test@accenture.com");
    expect(res).toHaveLength(1);
  });

});
