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
  checkLoggedInUserAuthority, checkUserPrivilege,checkUserRoleAccess
} = require("../../controller/AccessController");


describe("Test Case for checkLoggedInUserAuthority Func", () => {
  let token =
    "Bearer weeyJ0eXAiOiJKV1QiOiJSUzI1NiIsIng1dCI6Ii1LSTNROW5OUjdiUm9meG1lWm9YcWJIWkdldyIsImtpZi1LSTNROW5OUjdiUm9meG1lWm9YcWJIWkdldyJ9.eyJhdWQiOiJhcGk6Ly81ZTIxYTk5MC05ZjE5LTQwMTMtYmM5Mi0zNDA3M2NhYzJhNTMiLCc3MiOiJodHRwczovL3N0cy53aW5kb3dzLm5ldC9mMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIvIiwiaWF0IjoxNjk0MTU0NjIwLCJuYmYiOjE2OTQxNTQ2MjAsImV4cCI6MTY5NDE1ODk3NCwiYWNyIjoiMSIsImFpbyI6IkFZUUFlLzhVQUFBQUxNRGk5M0F2M3BtNW1xODZ0VFdyMWUrb2Q0ZzROd3NuaXFweGtQTllKdm1WeWRabWt3S09hZUxwUDh4RmRMSVlzNU9WNHZCOWRQMmFYdDFzcFFnY1VQRFF6MHpmRU5iZHRjdjZFa1NraDljUEtVbVFYOUE1Z2V3RndzWnVyUUdNNTFvelNDTTA3K0VJdFR0YzhycmNNWlBrVzBmcTVZVElWUGIwQzVxdWxKND0iLCJhbXIiOlsidGFwIiwibWZhIl0sImFwcGlkIjoiYTdlZThmODEtODhlNy00YmJkLThkMjAtYWU1NGIxYmRjZmZmIiwiYXBwaWRhY3IiOiIwIiwiZmFtaWx5X25hbWUiOiJKYXdhIiwiZ2l2ZW5fbmFtZSI6Ik5pZGhpIiwiaXBhZGRyIjoiMTIyLjE3Ny4xMDEuOTgiLCJuYW1lIjoiSmF3YSwgTmlkaGkiLCJvaWQiOiI5ZWQwYTM3ZS00NjU1LTQyMzItOTU5MC1iNzA2YzIwYWMyNGUiLCJvbnByZW1fc2lkIjoiUy0xLTUtMjEtODYxNTY3NTAxLTQxMzAyNzMyMi0xODAxNjc0NTMxLTU0Mzk3NDgiLCJyaCI6IjAuQVNZQURoMGg4MXNTdzBLRzJ6SXJHYVphSXBDcElWNFpueE5BdkpJMEJ6eXNLbE1tQUx3LiIsInJvbGVzIjpbIkRlZmF1bHRfQWNjZXNzIl0sInNjcCI6InVzZXJfaW1wZXJzb25hdGlvbiIsInN1YiI6IkJQbUFQQURWbkg2X1YzVlBJRlc4eGNsZFk5RVprcjA0TWJiZHNWdmMyT0UiLCJ0aWQiOiJmMzIxMWQwZS0xMjViLTQyYzMtODZkYi0zMjJiMTlhNjVhMjIiLCJ1bmlxdWVfbmFtZSI6Im5pZGhpLmphd2FAZHMuZGV2LmFjY2VudHVyZS5jb20iLCJ1cG4iOiJuaWRoaS5qYXdhQGRzLmRldi5hY2NlbnR1cmUuY29tIiwidXRpIjoiNDRXQ2FTTFRTVUdLS1IxTzlmQU9BQSIsInZlciI6IjEuMCJ9.UKk7YUM7wQBUAYvovCLtVVeIh9KCqyofgUmzPAdwviUJF6p8Y2rJ_3hHhDjumrNETie-eaYdYmWg974l1iY_Z3zrmVlky_0pbKHhtEX73C3A5kfJeOuBpRYfxBM2KNLiAsmMX4n4jXn2EUzi6c3PKLgLP62qmBp6jD-abOW_T6QJQPX_Y98jgU8VMKMBzH1a3L_R3jMx5nL5cFZu2gsC8fAckBHc8LUI-xroSvZPV3ukt71mAy8lNJn3PTXDPbY8GCWJovgnoP3S7z50tac3M8PlabUABNQrY9HVMo2yqjvCienwuJn4z0d42UFkD2bCNkaLnKhTYX5w0VOwakuzWw";

  it("Success Scenario when Assignee is super admin", async () => {
    const mockResult = [
      {
        roles: {
          role: "Super Admin",
          roleId: 1

        }
      }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    let res = await checkLoggedInUserAuthority(token, 70);
    expect(res.length).toBeGreaterThan(10);
  });

  it("Success Scenario when Assignee is client Admin", async () => {
    const mockResult = [
      {
        clientId: 70,
        roles: {
          role: "Client Admin",
          roleId: 2
        }
      }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    let res = await checkLoggedInUserAuthority(token, 70);
    expect(res.length).toBeGreaterThan(10);
  });
  
  it("Error Scenario when Assignee is client Admin", async () => {
    const mockResult = [
      {
        roles: {
          role: "Client Admin",
          roleId: 2
        }
      }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    await expect(checkLoggedInUserAuthority(token, 70)).rejects.toThrow(Error);
  });

  it("Client Admin does not exists", async () => {
    const mockResult = [
      {
        roles: {
          role: "Super Admin",
          roleId: 1

        }
      },
      {
        roles: {
          role: "Client Admin",
          roleId: 2

        }
      }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    await expect(checkLoggedInUserAuthority(token, 70)).rejects.toThrow(Error);
  });

  it("Client Admin exists", async () => {
    const mockResult = [
      {
        roles: {
          role: "Super Admin",
          roleId: 1

        }
      },
      {
        clientId: 70,
        roles: {
          role: "Client Admin",
          roleId: 2

        }
      }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    let res = await checkLoggedInUserAuthority(token, 70);
    expect(res.length).toBeGreaterThan(10);
  });

  it("Error Handling - Client Admin ", async () => {
    const mockResult = [
      {
        roles: {
          role: "Client Admin",
          roleId: 2

        }
      }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    await expect(checkLoggedInUserAuthority(token, 70)).rejects.toThrow(Error);
  });

  it("Error Handling - Unauthorized Access role", async () => {
    const mockResult = [
      {
        roles: {
          role: "Client Viewer",
          roleId: 4

        }
      }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    await expect(checkLoggedInUserAuthority(token, 70)).rejects.toThrow(Error);
  });

  it("Forbidden", async () => {
    const mockResult = [
      []
    ]
    sequelize.query.mockResolvedValue(mockResult);
    await expect(checkLoggedInUserAuthority(token, 70)).rejects.toThrow(Error);
  });

  it("Catch Block Error Handling - checkLoggedInUserAuthority", async () => {
    await expect(checkLoggedInUserAuthority(token, 70)).rejects.toThrow(Error);
  });

  it("Catch Block Error Handling - checkUserPrivilege", async () => {
    await expect(checkUserPrivilege(token)).rejects.toThrow(Error);
  });

  it("Success Scenario - checkUserRoleAccess", async () => {
    const mockResult = [
      {
        roles: {
          role: "Super Admin",
          roleId: 1

        }
      }
    ]
    sequelize.query.mockResolvedValue(mockResult);
    let res = await checkUserRoleAccess("test@accenture.com", 70, 4);
    expect(res[0].roles.roleId).toEqual(1);
  });

});
