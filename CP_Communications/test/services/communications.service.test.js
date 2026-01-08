const { callStoredProcedure, callStoredProcedureMsSQL } = require("@cp/common");
const sequelize = require("../../config/database");

jest.mock("@cp/common", () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    callStoredProcedure: jest.fn(),
    callStoredProcedureMsSQL: jest.fn(),
  };
});

jest.mock("../../config/database", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    define: jest.fn(),
    QueryTypes: {
      RAW: "raw",
    },
  };
});

jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn().mockReturnValue({
    request: jest.fn().mockReturnThis(),
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValueOnce({
      recordset: [{ success: true }],
    }),
  }),
}));

const mssqlDB = require("../../config/mssqldatabase");

const {
  deleteCommunication,
  createCommunicationV2,
  createCommunicationV3,
  updateCommunicationV2,
  updateCommunicationV3,
  deleteCommunicationV2,
} = require("../../services/communications.service");

describe("communications.service", () => {
  describe("createCommunication - V2", () => {
    const projectId = "59ca82fc-88a3-4987-b265-540d0342ad60";
    let payload;
    let context;
    beforeEach(() => {
      context = {
        error: jest.fn(),
        log: jest.fn(),
        log: { error: jest.fn() },
      };

      payload = {
        title: "Announcement",
        description:
          "Email from CALs outlining the transformation purpose and goals.",
        status: "Not Started",
        channel: "7659c4a3-9c63-4f37-bb02-021df89fc831",
        content: ["Video"],
        owner: "Max Meyer",
        startDate: "2023-08-20",
        endDate: "2023-12-13",
        frequency: "Daily",
        stakeholderGroups: ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
        changeImpacts: ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
        priority: true,
        approver: "ABC",
        sender: "Sipos Veronika",
        locations: {
          level1: ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
          level2: ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          level3: ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"],
        },
        workstreams: [
          "01380450-444B-4D04-A871-81B2778C3686",
          "30A46A83-4093-4D3B-AC6C-2CD3A997244A",
        ],
        internalExternal: "Both",
        legalContact: false,
        languagesId: ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
        contentSources: "source",
        engagementLevel: 66,
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should create a new communication event", async () => {
      const response = {
        OutputMessage: "Communication Announcement is successfully created !",
        CommunicationUId: "16DDFF97-17CB-4D1C-B640-87EB1AB25AB5",
        OutputCode: 1,
      };
      sequelize.query
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([response]);

      const result = await createCommunicationV2(projectId, payload, context);
      expect(result).toEqual([response]);
    });

    it("failure scenario", async () => {
      sequelize.query.mockRejectedValue(new Error());
      await expect(
        createCommunicationV2(projectId, payload, context)
      ).rejects.toThrow(Error);
    });

    it("should throw CustomError if duplicate communication exists", async () => {
      sequelize.query.mockResolvedValueOnce([
        { CommunicationUId: "abc", StartDate: "2023-08-20" }, // same as payload.startDate
      ]);

      await expect(
        createCommunicationV2(projectId, payload, context)
      ).rejects.toThrow("Communication already exists");
    });
  });

  describe("createCommunication - V3", () => {
    const projectId = "EFBD1670-2E75-44EC-8C0F-C89EAA93ECF8";
    let payload;
    let context;

    beforeEach(() => {
      context = {
        error: jest.fn(),
        log: { error: jest.fn() },
      };

      payload = {
        title: "createcommdesc205",
        description: "createcommdesc",
        owner: ["sss"],
        approver: [],
        contentSources: null,
        status: "In Progress",
        channel: "Email",
        content: ["Audio"],
        engagementLevel: null,
        sender: "sss",
        startDate: "2031-03-07T00:00:00.000Z",
        endDate: null,
        level04Ids: ["BE7F168B-A6A0-49A2-B876-B72BD54B8CB9"],
        priority: "Yes",
        changeImpactIds: ["D10477EA-8D24-40F6-8495-37433ABBAE3D"],
        workstreamIds: [],
        internalOrExternal: null,
        legalContact: null,
        languageIds: [],
        locations: {
          level1Ids: ["977DFA28-975C-4F81-8AF6-21ECB9C4F72C"],
          level2Ids: [
            "F1EB8725-325B-4A06-89EB-06034BC04801",
            "1E982EB4-0CDE-4E41-8FA8-0EF6633A4FFA",
            "3F0CF420-A3DD-4AA8-9B28-3C5BE36E98C4",
            "BC36609B-F48A-41F9-AD02-A4BE05583709",
          ],
          level3Ids: [
            "9F7E2FE2-82CD-4BF3-916D-07D81DCDF4A7",
            "5B64A107-02C9-4955-AF47-BD01C6C50017",
            "57A49802-372C-45BC-B8F1-BC2593EBF825",
            "0899A8ED-9975-492E-95D4-99B636C3911F",
            "6F769F06-9F07-4B68-BC46-00FF5448362C",
            "BE585790-D7E2-4F55-A271-3FB4CF295643",
            "7D55EC5E-1E4F-4675-AD17-BAEBBC6516D1",
            "6B860785-F60D-445C-AE4D-F0FA5DE31361",
            "01682725-28BB-4853-A2C8-FA7730CD22F3",
          ],
        },
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should throw an error when duplicate title and start date exists", async () => {
      const mockCommData = [
        {
          CommunicationUId: "some-uuid",
          Title: "createcommdesc205",
          StartDate: payload.startDate, // Use the same start date as in the payload
        },
      ];

      mssqlDB.executeQuery = jest.fn().mockResolvedValue(mockCommData);

      await expect(
        createCommunicationV3(projectId, payload, context)
      ).rejects.toThrow(Error);
      expect(context.log.error).toHaveBeenCalled(); // Ensure error is logged in context
    });

    it("failure scenario", async () => {
      callStoredProcedureMsSQL.mockRejectedValue(new Error());
      mssqlDB.executeQuery = jest.fn().mockResolvedValue([]); // Ensure no duplicates

      await expect(
        createCommunicationV3(projectId, payload, context)
      ).rejects.toThrow(Error);
      expect(context.log.error).toHaveBeenCalled(); // Ensure error is logged in context
    });
  });

  describe("updateCommunication V2", () => {
    const CommunicationId = "00227bc3-f326-4b9b-bc1a-658605a211ff";
    let payload;
    let context;
    const projectId = "59ca82fc-88a3-4987-b265-540d0342ad60";
    beforeEach(() => {
      context = {
        error: jest.fn(),
        log: jest.fn(),
        log: { error: jest.fn() },
      };
      payload = {
        title: "Announcement 333",
        owner: "Jane Doe Smith",
        workstreams: [
          "01380450-444B-4D04-A871-81B2778C3686",
          "30A46A83-4093-4D3B-AC6C-2CD3A997244A",
        ],
        languagesId: ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
        stakeholderGroups: ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
        changeImpacts: ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
        content: ["Video"],
        channel: "7659c4a3-9c63-4f37-bb02-021df89fc831",
        locations: {
          level1: ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
          level2: ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          level3: ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"],
        },
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should update communication", async () => {
      const response = {
        OutputMessage:
          "Communication Announcement 333 is successfully updated!",
        CommunicationUId: "16DDFF97-17CB-4D1C-B640-87EB1AB25AB5",
        OutputCode: 200,
      };

      sequelize.query
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([response]);

      const result = await updateCommunicationV2(
        projectId,
        CommunicationId,
        payload,
        context
      );
      expect(result).toEqual([response]);
    });

    it("failure scenario", async () => {
      sequelize.query.mockRejectedValue(new Error());
      await expect(
        updateCommunicationV2(projectId, CommunicationId, payload, context)
      ).rejects.toThrow(Error);
    });

    it("should throw CustomError if duplicate title + start date exists in update", async () => {
      const mockCommData = [
        {
          CommunicationUId: "different-id",
          Title: payload.title,
          StartDate: "2023-08-20T00:00:00Z",
        },
      ];

      sequelize.query.mockResolvedValueOnce(mockCommData);

      await expect(
        updateCommunicationV2(
          projectId,
          CommunicationId,
          {
            ...payload,
            startDate: "2023-08-20T00:00:00Z",
          },
          context
        )
      ).rejects.toThrow("Communication already exists");
    });
  });

  describe("updateCommunication V3", () => {
    const CommunicationId = "00227bc3-f326-4b9b-bc1a-658605a211ff";
    let payload;
    let context;
    const projectId = "59ca82fc-88a3-4987-b265-540d0342ad60";
    beforeEach(() => {
      context = {
        error: jest.fn(),
        log: jest.fn(),
        log: { error: jest.fn() },
      };
      payload = {
        title: "Announcement 333",
        owner: ["Jane", "Doe", "Smith"],
        approver: ["Jane", "Doe", "Smith"],
        workstreams: [
          "01380450-444B-4D04-A871-81B2778C3686",
          "30A46A83-4093-4D3B-AC6C-2CD3A997244A",
        ],
        languagesId: ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
        stakeholderGroups: ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
        changeImpacts: ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
        content: ["Video"],
        channel: "7659c4a3-9c63-4f37-bb02-021df89fc831",
        locations: {
          level1: ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
          level2: ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          level3: ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"],
        },
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should update communication", async () => {
      let response = {
        OutputMessage:
          "Communication Announcement 333  is successfully updated!",
        CommunicationUId: "16DDFF97-17CB-4D1C-B640-87EB1AB25AB5",
        OutputCode: 200,
      };
      sequelize.query.mockImplementation((query) => {
        const data = query.split(" ");
        if (data.includes("usp_updatecommunication_v2")) {
          return response;
        }
        return null;
      });
      const result = await updateCommunicationV3(
        projectId,
        CommunicationId,
        payload,
        context
      );
      expect(result).toMatchObject(response);
    });

    it("failure scenario", async () => {
      sequelize.query.mockRejectedValue(new Error());
      await expect(
        updateCommunicationV3(projectId, CommunicationId, payload, context)
      ).rejects.toThrow(Error);
    });
    it("should throw CustomError if duplicate title + start date exists in update v3", async () => {
      const mockCommData = [
        {
          CommunicationUId: "different-id",
          Title: payload.title,
          StartDate: "2023-08-20T00:00:00Z",
        },
      ];

      sequelize.query.mockResolvedValueOnce(mockCommData);

      await expect(
        updateCommunicationV3(
          projectId,
          CommunicationId,
          {
            ...payload,
            startDate: "2023-08-20T00:00:00Z",
          },
          context
        )
      ).rejects.toThrow("Communication already exists");
    });
  });

  describe("deleteCommunication", () => {
    const projectUId = "59ca82fc-88a3-4987-b265-540d0342ad60";
    const communicationUId = "00227bc3-f326-4b9b-bc1a-658605a211ff";
    let context;

    beforeEach(() => {
      context = {
        log: { error: jest.fn() },
        userInfoUId: "a8db9114-9554-45c9-8ae1-14ba1dea1ea9",
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should soft-delete a communication", async () => {
      await deleteCommunication(context, projectUId, communicationUId);
      expect(callStoredProcedure).toHaveBeenCalledWith(
        context,
        sequelize,
        "usp_deletecommunication",
        {
          QueryType: "DELETE",
          UserInfoUId: "a8db9114-9554-45c9-8ae1-14ba1dea1ea9",
          ids: "59ca82fc-88a3-4987-b265-540d0342ad60",
        }
      );
    });

    it("should catch and log database error", async () => {
      callStoredProcedure.mockRejectedValue(new Error());

      await expect(
        deleteCommunication(context, projectUId, communicationUId)
      ).rejects.toThrow(Error);

      expect(context.log.error).toHaveBeenCalled();
    });
  });

  describe("deleteCommunicationV2", () => {
    let context;
    const projectUId = "59ca82fc-88a3-4987-b265-540d0342ad60";
    const communicationUId = "00227bc3-f326-4b9b-bc1a-658605a211ff";

    beforeEach(() => {
      context = {
        log: { error: jest.fn() },
        userInfoUId: "a8db9114-9554-45c9-8ae1-14ba1dea1ea9",
      };
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("should soft-delete a communication", async () => {
      callStoredProcedureMsSQL.mockResolvedValue({
        recordset: [],
      });

      await deleteCommunicationV2(context, projectUId, communicationUId);

      expect(callStoredProcedureMsSQL).toHaveBeenCalledWith(
        context,
        mssqlDB.getRequest(),
        "usp_deactivatecommunication",
        {
          QueryType: "DELETE",
          UserInfoUId: "a8db9114-9554-45c9-8ae1-14ba1dea1ea9",
          ids: projectUId,
        }
      );
    });

    it("should catch and log database error", async () => {
      callStoredProcedureMsSQL.mockRejectedValue(new Error());

      await expect(
        deleteCommunicationV2(context, projectUId, communicationUId)
      ).rejects.toThrow(Error);

      expect(context.log.error).toHaveBeenCalled();
    });

    it("should return empty array if no recordset returned", async () => {
      callStoredProcedureMsSQL.mockResolvedValue({});

      const result = await deleteCommunicationV2(
        context,
        projectUId,
        communicationUId
      );
      expect(result).toEqual([]);
    });
  });
});
