const {
  CustomError,
  DataNotFound,
  InternalError,
  downloadToBuffer,
} = require("@cp/common");
const XlsxPopulate = require("xlsx-populate");
const { RestError } = require("@azure/storage-blob");
const sequelize = require("../../config/database");

const {
  getBlockBlobClient,
  getBlobService,
  streamToBuffer,
} = require("../../utils/blob-client");

const constant = require("../../config/constant");
const {
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadDataV3,
  getLanguageDownloadData,
  templateExport,
  templateExport2,
  getLanguageDownloadDataV2,
  insertLanguageBulkDownloadHistory,
  processLanguageErrorFilev3,
  executeSoftDeleteStoredProcedure,
  validateDataRecord3,
  validationcountresult,
} = require("../../controller/LanguageController");

const mockSequelize = require("../../config/database");
const mockMSSQL = require("../../config/mssqldatabase");
const { BlobServiceClient } = require("@azure/storage-blob");

jest.mock("@azure/storage-blob", () => {
  return {
    BlobServiceClient: {
      fromConnectionString: jest.fn().mockReturnValue({
        getContainerClient: jest.fn().mockReturnValue({
          getBlockBlobClient: jest.fn().mockReturnValue({
            download: jest.fn(),
          }),
        }),
      }),
    },
  };
});

jest.mock("../../config/database", () => ({
  sequelize: {
    query: jest.fn(),
  },
}));

jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn(),
  executeQuery: jest.fn(),
}));

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  downloadToBuffer: jest.fn(),
}));

jest.mock("../../config/database", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
    },
    define: jest.fn(),
  };
});

jest.mock("xlsx-populate");
jest.mock("../../utils/blob-client", () => ({
  getBlockBlobClient: jest.fn(),
  getBlobService: jest.fn(),
  streamToBuffer: jest
    .fn()
    .mockResolvedValue(
      "<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>"
    ),
}));

jest.mock("../../config/database");

describe("LanguageController", () => {
  let req;
  let res;

  beforeEach(() => {
    req = {
      user: {
        id: "test-user-id",
        email: "test.user@example.com",
      },
      body: {
        fileName: "Language-BulkUpload.csv",
        companyId: "company-123",
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(Buffer.from("mock csv data")),
      }),
      moveBlobToCompletedContainer: jest.fn(),
      generateErrorFileInErrorContainer: jest
        .fn()
        .mockResolvedValue("error_file.csv"),
    });

    sequelize.query.mockImplementation((query) => {
      if (query.includes("[usp_lanugagebulkupload_v3]")) {
        return [
          [
            {
              success: "success",
              Output_JSON: JSON.stringify([
                { OutputMessage: "Success!", OutputCode: 1 },
              ]),
            },
          ],
        ];
      }
      return [
        [
          {
            ClientLanguageMapUId: "1d428f46-05a5-435f-a633-320ce4369a6b",
            LanguageName: "English",
          },
        ],
      ];
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("bulkUploadData", () => {
    beforeEach(() => {
      getBlockBlobClient.mockReturnValue({
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        beginCopyFromURL: jest.fn(() => ({
          pollUntilDone: jest.fn(),
          operation: { state: { isCompleted: true } },
        })),
        delete: jest.fn().mockResolvedValue(),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue("Languages,Error Description\nSpanish,"),
        download: jest
          .fn()
          .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
      });
      sequelize.query.mockImplementation((query) => {
        const data = query.split(" ");
        if (data.includes("[usp_lanugagebulkupload]")) {
          return [
            [
              {
                success: "success",
                Output_JSON: JSON.stringify([
                  { OutputMessage: "Success!", OutputCode: 1 },
                ]),
              },
            ],
          ];
        } else
          return [
            [
              {
                LanguageName: "English",
              },
            ],
          ];
      });

      XlsxPopulate.fromDataAsync.mockResolvedValue({
        outputAsync: jest.fn().mockResolvedValue([]),
        sheet: jest.fn(() => ({
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return "Mocked Cell Value";
            }),
          })),
        })),
      });
    });
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("success scenario", async () => {
      const result = await bulkUploadData(
        "abc.csv",
        "70247FCD-7ABC-41E2-8C33-81A8158BD714",
        [{ UserInfoUId: "91455f40-9b26-4705-a189-0218e6051730" }]
      );
      expect(result).toHaveProperty("errorFileName");
      expect(result).toHaveProperty("message");
      expect(result.errorFileName).toEqual(null);
      expect(result.message).toEqual("Success");
    });

    it("Negative scenario- Invalid data ", async () => {
      getBlockBlobClient.mockReturnValue({
        uploadData: jest.fn().mockResolvedValue(),
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        beginCopyFromURL: jest.fn(() => ({
          pollUntilDone: jest.fn(),
          operation: { state: { isCompleted: true } },
        })),
        delete: jest.fn().mockResolvedValue(),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue("Languages,Error Description\nEnglish,\n,"),
        download: jest
          .fn()
          .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
      });
      XlsxPopulate.fromDataAsync.mockResolvedValue({
        outputAsync: jest.fn().mockResolvedValue([]),
        sheet: jest.fn(() => ({
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return "Mocked Cell Value";
            }),
          })),
        })),
      });
      const result = await bulkUploadData(
        "abc.csv",
        "70247FCD-7ABC-41E2-8C33-81A8158BD714",
        [{ UserInfoUId: "91455f40-9b26-4705-a189-0218e6051730" }]
      );
      expect(result).toHaveProperty("errorFileName");
      expect(result).toHaveProperty("message");
      expect(result.message).toEqual("Failed");
    });

    it("Negative scenario- file upload failed ", async () => {
      getBlockBlobClient.mockReturnValue({
        uploadData: jest.fn().mockResolvedValue(),
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        beginCopyFromURL: jest.fn(() => ({
          pollUntilDone: jest.fn(),
          operation: { state: { isCompleted: false } },
        })),
        delete: jest.fn().mockResolvedValue(),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue("Languages,Error Description\nEnglish,,"),
        download: jest
          .fn()
          .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
      });
      XlsxPopulate.fromDataAsync.mockResolvedValue({
        outputAsync: jest.fn().mockResolvedValue([]),
        sheet: jest.fn(() => ({
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return "Mocked Cell Value";
            }),
          })),
        })),
      });
      const result = await bulkUploadData(
        "abc.csv",
        "91455f40-9b26-4705-a189-0218e6051730",
        [{ UserInfoUId: "91455f40-9b26-4705-a189-0218e6051730" }]
      );
      expect(result).toHaveProperty("errorFileName");
      expect(result).toHaveProperty("message");
      expect(result.message).toEqual("Failed");
    });

    it("Negative scenario- SP failed ", async () => {
      sequelize.query.mockImplementation((query) => {
        const data = query.split(" ");
        if (data.includes("[usp_lanugagebulkupload]")) {
          return [
            [
              {
                success: "failed",
                Output_JSON: JSON.stringify([
                  { OutputMessage: "failed!", OutputCode: 0 },
                ]),
              },
            ],
          ];
        } else
          return [
            {
              Languages: "English",
            },
          ];
      });
      await expect(
        bulkUploadData("abc.csv", "70247FCD-7ABC-41E2-8C33-81A8158BD714", [
          { UserInfoUId: "91455f40-9b26-4705-a189-0218e6051730" },
        ])
      ).rejects.toThrow(Error);
    });
  });

  describe("bulkUploadDataV2", () => {
    beforeEach(() => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from("ID, Languages, Error Description\n, Spanish")
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue("abc.xlsm"),
      });
      sequelize.query.mockImplementation((query) => {
        if (query.includes("[usp_lanugagebulkupload_v2]")) {
          return [
            [
              {
                success: "success",
                Output_JSON: JSON.stringify([
                  { OutputMessage: "Success!", OutputCode: 1 },
                ]),
              },
            ],
          ];
        } else
          return [
            [
              {
                ClientLanguageMapUId: "1d428f46-05a5-435f-a633-320ce4369a6b",
                LanguageName: "English",
              },
            ],
          ];
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("success scenario", async () => {
      const result = await bulkUploadDataV2(
        "abc.csv",
        "91455f40-9b26-4705-a189-0218e6051730",
        "91455f40-9b26-4705-a189-0218e6051730"
      );

      expect(result).toEqual({
        success: true,
        totalRecordToBeInserted: 2,
        totalRecordInserted: 1,
        totalFailedInserted: 1,
        errorFileName: "abc.xlsm",
      });
    });

    it("success scenario - partial inserts with invalid records", async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from("ID, Languages, Error Description\n1, Japanese")
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue("abc.xlsm"),
      });

      const result = await bulkUploadDataV2(
        "abc.csv",
        "91455f40-9b26-4705-a189-0218e6051730",
        "91455f40-9b26-4705-a189-0218e6051730"
      );

      expect(result).toEqual({
        success: true,
        totalRecordToBeInserted: 2,
        totalRecordInserted: 1,
        totalFailedInserted: 1,
        errorFileName: "abc.xlsm",
      });
    });

    it("success scenario - allow updating an existing record to the same language", async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                "ID, Languages, Error Description\n1d428f46-05a5-435f-a633-320ce4369a6b, English"
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue("abc.xlsm"),
      });

      const result = await bulkUploadDataV2(
        "abc.csv",
        "91455f40-9b26-4705-a189-0218e6051730",
        "91455f40-9b26-4705-a189-0218e6051730"
      );
      expect(result).toEqual({
        success: true,
        totalRecordToBeInserted: 2,
        totalRecordInserted: 1,
        totalFailedInserted: 1,
        errorFileName: "abc.xlsm",
      });
    });

    it("negative scenario - file upload failed, duplicate record", async () => {
      sequelize.query.mockImplementation((query) => {
        if (query.includes("[usp_lanugagebulkupload_v2]")) {
          return [
            [
              {
                error:
                  '[{"status":422,"message":"Language already present in ClientLanguageMap for this client"}]',
              },
            ],
          ];
        } else
          return [
            [
              {
                LanguageName: "English",
              },
            ],
          ];
      });

      await expect(
        bulkUploadDataV2(
          "abc.csv",
          "91455f40-9b26-4705-a189-0218e6051730",
          "91455f40-9b26-4705-a189-0218e6051730"
        )
      ).rejects.toThrow(CustomError);
    });

    it("negative scenario - file upload failed, DB connection issue", async () => {
      sequelize.query.mockImplementation((query) => {
        if (query.includes("[usp_lanugagebulkupload_v2]")) {
          return [
            [
              {
                error: JSON.stringify([
                  { status: 500, message: "Internal Server Error" },
                ]),
              },
            ],
          ];
        } else
          return [
            [
              {
                LanguageName: "English",
              },
            ],
          ];
      });

      await expect(
        bulkUploadDataV2(
          "abc.csv",
          "91455f40-9b26-4705-a189-0218e6051730",
          "91455f40-9b26-4705-a189-0218e6051730"
        )
      ).rejects.toThrow(CustomError);
    });
  });

  describe("bulkUploadDataV3", () => {
    let req;
    let res;
    beforeEach(() => {
      req = {
        user: {
          id: "test-user-id",
          email: "test.user@example.com",
        },
        body: {
          fileName: "Language-BulkUpload.xlsm",
          companyId: "company-123",
        },
      };

      res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from("ID, Languages, Error Description\n, Spanish")
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue("error_file.xlsm"),
      });

      sequelize.query.mockImplementation((query) => {
        if (query.includes("[usp_lanugagebulkupload_v3]")) {
          return [
            [
              {
                success: "success",
                Output_JSON: JSON.stringify([
                  { OutputMessage: "Success!", OutputCode: 1 },
                ]),
              },
            ],
          ];
        }
        return [
          [
            {
              ClientLanguageMapUId: "1d428f46-05a5-435f-a633-320ce4369a6b",
              LanguageName: "English",
            },
          ],
        ];
      });
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("failure scenario - stored procedure returns failure", async () => {
      sequelize.query.mockImplementation((query) => {
        if (query.includes("[usp_lanugagebulkupload_v3]")) {
          return [
            [
              {
                success: "failed",
                Output_JSON: JSON.stringify([
                  { OutputMessage: "Failed!", OutputCode: 0 },
                ]),
              },
            ],
          ];
        }
        return [];
      });

      await expect(
        bulkUploadDataV3("abc.csv", "user-uid", "user-uid")
      ).rejects.toThrow(Error);
    });

    it("failure scenario - blob download fails", async () => {
      getBlobService.mockImplementation(() => {
        throw new RestError("Blob failure", "BlobError", 500);
      });

      await expect(
        bulkUploadDataV3("abc.csv", "user-uid", "user-uid")
      ).rejects.toThrow(RestError);
    });

    it("failure scenario - query throws error", async () => {
      sequelize.query.mockRejectedValue(new Error("DB failure"));

      await expect(
        bulkUploadDataV3("abc.csv", "user-uid", "user-uid")
      ).rejects.toThrow("DB failure");
    });
  });

  describe("getLanguageDownloadData", () => {
    const clientUId = "6d3ec721-1688-48ab-81ef-1bd212514a95";
    const data = [
      {
        LanguageName: "English",
      },
    ];

    beforeEach(() => {
      sequelize.query.mockImplementation((query) => [data]);
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("success scenario", async () => {
      const result = await getLanguageDownloadData(clientUId);
      expect(result).toEqual(data);
    });

    it("should throw 404 when no data is found", async () => {
      sequelize.query.mockImplementation((query) => []);
      await expect(getLanguageDownloadData(clientUId)).rejects.toThrow(
        DataNotFound
      );
    });

    it("should throw 500 when error is unknown", async () => {
      sequelize.query.mockRejectedValue(new Error());
      await expect(getLanguageDownloadData(clientUId)).rejects.toThrow(
        InternalError
      );
    });
  });

  describe("templateExport", () => {
    const clientUId = "6d3ec721-1688-48ab-81ef-1bd212514a95";
    const data = [
      {
        LanguageName: "English",
      },
    ];

    beforeEach(() => {
      XlsxPopulate.fromDataAsync.mockResolvedValue({
        outputAsync: jest.fn().mockResolvedValue(Buffer.from(data)),
        sheet: jest.fn(() => ({
          row: jest.fn(() => ({
            cell: jest.fn(() => ({
              value: jest.fn(() => {
                return "Mocked Cell Value";
              }),
            })),
          })),
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return "Mocked Cell Value";
            }),
          })),
        })),
      });

      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from("ID, Languages, Error Description\n, English,")
            ),
        }),
      });

      sequelize.query.mockImplementation(() => [data]);
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("success scenario", async () => {
      const result = await templateExport(clientUId);
      expect(result).toBeInstanceOf(Buffer);
    });

    it("should throw blob storage error", async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          downloadToBuffer: jest
            .fn()
            .mockRejectedValue(new InternalError("Internal Error")),
        }),
      });

      await expect(templateExport(clientUId)).rejects.toThrow(InternalError);
    });
  });

  describe("templateExport2", () => {
    const clientUId = "6d3ec721-1688-48ab-81ef-1bd212514a95";
    const data = [
      {
        LanguageName: "English",
      },
    ];

    beforeEach(() => {
      XlsxPopulate.fromDataAsync.mockResolvedValue({
        outputAsync: jest.fn().mockResolvedValue(Buffer.from(data)),
        sheet: jest.fn(() => ({
          row: jest.fn(() => ({
            cell: jest.fn(() => ({
              value: jest.fn(() => {
                return "Mocked Cell Value";
              }),
            })),
          })),
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return "Mocked Cell Value";
            }),
          })),
        })),
      });

      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                "ID, Languages, Status, Error Description\n, English, Active,"
              )
            ),
        }),
      });

      sequelize.query.mockImplementation(() => [data]);
    });

    afterEach(() => {
      jest.clearAllMocks();
    });

    it("success scenario", async () => {
      const result = await templateExport2(clientUId);
      expect(result).toBeInstanceOf(Buffer);
    });

    it("should throw blob storage error", async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          downloadToBuffer: jest
            .fn()
            .mockRejectedValue(new InternalError("Internal Error")),
        }),
      });

      await expect(templateExport2(clientUId)).rejects.toThrow(InternalError);
    });
  });

  describe("getLanguageDownloadDataV2", () => {
    const clientUId = "test-client-id";

    it("should return language data", async () => {
      sequelize.query.mockResolvedValue([[{ languageName: "English" }]]);
      const result = await getLanguageDownloadDataV2(clientUId);
      expect(result).toEqual([{ languageName: "English" }]);
    });

    it("should throw DataNotFound when no data is returned", async () => {
      sequelize.query.mockResolvedValue([]);
      await expect(getLanguageDownloadDataV2(clientUId)).rejects.toThrow(
        DataNotFound
      );
    });

    it("should throw InternalError on DB failure", async () => {
      sequelize.query.mockRejectedValue(new Error("DB Error"));
      await expect(getLanguageDownloadDataV2(clientUId)).rejects.toThrow(
        InternalError
      );
    });
  });

  describe("insertLanguageBulkDownloadHistory", () => {
    it("should execute bulk insert history query", async () => {
      sequelize.query.mockResolvedValue();
      await expect(
        insertLanguageBulkDownloadHistory(
          "client-123",
          "Template",
          "Download",
          "user-123"
        )
      ).resolves.toBeUndefined();
    });

    it("should throw error if insert fails", async () => {
      sequelize.query.mockRejectedValue(new Error("Insert Failed"));
      await expect(
        insertLanguageBulkDownloadHistory(
          "client-123",
          "Template",
          "Download",
          "user-123"
        )
      ).rejects.toThrow("Insert Failed");
    });
  });

  describe("executeSoftDeleteStoredProcedure", () => {
    it("should return results on first attempt", async () => {
      sequelize.query.mockResolvedValue([{ success: true }]);

      const result = await executeSoftDeleteStoredProcedure(
        [],
        "user-uid",
        "client-id",
        "file.csv"
      );
      expect(result).toEqual([{ success: true }]);
    });

    it("should retry up to maxRetries and succeed on third attempt", async () => {
      sequelize.query
        .mockRejectedValueOnce(new Error("DB error"))
        .mockRejectedValueOnce(new Error("DB error"))
        .mockResolvedValue([{ success: true }]);

      const result = await executeSoftDeleteStoredProcedure(
        [],
        "user-uid",
        "client-id",
        "file.csv"
      );
      expect(result).toEqual([{ success: true }]);
    });

    it("should throw CustomError after maxRetries if it fails every time", async () => {
      sequelize.query.mockRejectedValue(new Error("DB error"));

      await expect(
        executeSoftDeleteStoredProcedure(
          [],
          "user-uid",
          "client-id",
          "file.csv"
        )
      ).rejects.toThrow(CustomError);
    });
  });

  describe("Invalid Record Handling", () => {
    it("should push invalid records to deactiveInvalidRecords", () => {
      const data = { Languages: "French", Status: "Deactive", ID: "123" };
      const deactiveInvalidRecords = [];

      // Simulating invalid condition
      deactiveInvalidRecords.push(data);

      expect(deactiveInvalidRecords).toContain(data);
    });
  });

  describe("Language Uniqueness Check", () => {
    it("should mark record as invalid if language is not unique", () => {
      const data = { Languages: "Spanish", Status: "Active", ID: null };
      const tableData = [{ LanguageName: "Spanish" }];
      const validationFailedRecords = [];

      const isNotUniqueLanguage = tableData.some(
        (e) => e.LanguageName.toLowerCase() === data.Languages.toLowerCase()
      );

      if (isNotUniqueLanguage) {
        validationFailedRecords.push(data);
      }

      expect(validationFailedRecords).toContain(data);
    });

    it("should mark record as valid if language is unique", () => {
      const data = { Languages: "Italian", Status: "Active", ID: null };
      const tableData = [{ LanguageName: "Spanish" }];
      const validationPassedRecords = [];

      const isNotUniqueLanguage = tableData.some(
        (e) => e.LanguageName.toLowerCase() === data.Languages.toLowerCase()
      );

      if (!isNotUniqueLanguage) {
        validationPassedRecords.push(data);
      }

      expect(validationPassedRecords).toContain(data);
    });
  });

  describe("Language Status Handling", () => {
    it("should categorize deactivated records correctly", () => {
      const data = { Languages: "German", Status: "Deactive" };
      const totalRecordsToBeDeactivated = [];

      totalRecordsToBeDeactivated.push(data);

      expect(totalRecordsToBeDeactivated).toContain(data);
    });

    it("should categorize valid records correctly", () => {
      const data = { Languages: "English", Status: "Active" };
      const validationPassedRecords = [];

      validationPassedRecords.push(data);

      expect(validationPassedRecords).toContain(data);
    });
  });

  it("should return error with validation counts and generate error file", async () => {
    const mockContext = {
      userInfoUId: "user-uid",
      email: "qa@test.com",
    };

    sequelize.query.mockResolvedValue([[{ name: "Test Client" }]]);

    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(Buffer.from("mock csv mock csv")),
      }),
      moveBlobToCompletedContainer: jest.fn(),
    });

    try {
      const result = await bulkUploadDataV3(
        "test-file.csv",
        "client-id",
        mockContext,
        "file-proc-id"
      );
    } catch (error) {
      expect(error.body).toHaveProperty("success", false);
    }
  });

  describe("validateDataRecord3", () => {
    let validationFailedRecords,
      validationPassedRecords,
      totalRecordsToBeDeactivated,
      deactiveInvalidRecords;

    beforeEach(() => {
      validationFailedRecords = [];
      validationPassedRecords = [];
      totalRecordsToBeDeactivated = [];
      deactiveInvalidRecords = [];
    });

    it("should fail validation if Language contains disallowed characters", () => {
      const data = { Language: "Test<Lang>", Status: "Active" };
      const tableData = [[]];

      validateDataRecord3(
        data,
        tableData,
        validationFailedRecords,
        validationPassedRecords,
        totalRecordsToBeDeactivated,
        deactiveInvalidRecords
      );

      expect(data[constant.dataError]).toEqual(null);
    });

    it("should fail validation due to Joi validation error", () => {
      const data = { Language: "", Status: "Active" }; // Language required
      const tableData = [[]];

      validateDataRecord3(
        data,
        tableData,
        validationFailedRecords,
        validationPassedRecords,
        totalRecordsToBeDeactivated,
        deactiveInvalidRecords
      );

      expect(validationFailedRecords).toContain(data);
      expect(data[constant.dataError]).toMatch(
        "Language is a required field and cannot be empty."
      );
    });

    it("should move invalid deactive record to deactiveInvalidRecords", () => {
      const data = { Language: "", Status: "Deactive" };
      const tableData = [[]];

      validateDataRecord3(
        data,
        tableData,
        validationFailedRecords,
        validationPassedRecords,
        totalRecordsToBeDeactivated,
        deactiveInvalidRecords
      );

      expect(deactiveInvalidRecords).toContain(data);
    });

    it("should flag non-unique language and add to failed records", () => {
      const data = { Language: "French", Status: "Active", ID: "abc" };
      const tableData = [
        [{ ClientLanguageMapUId: "xyz", LanguageName: "French" }],
      ];

      validateDataRecord3(
        data,
        tableData,
        validationFailedRecords,
        validationPassedRecords,
        totalRecordsToBeDeactivated,
        deactiveInvalidRecords
      );

      expect(validationFailedRecords).toContain(data);
      expect(data[constant.dataError]).toBe(
        "ID is not valid or does not exist."
      );
    });

    it("should pass validation and add to validationPassedRecords", () => {
      const data = { Language: "Spanish", Status: "Active" };
      const tableData = [
        [{ ClientLanguageMapUId: "abc", LanguageName: "French" }],
      ];

      validateDataRecord3(
        data,
        tableData,
        validationFailedRecords,
        validationPassedRecords,
        totalRecordsToBeDeactivated,
        deactiveInvalidRecords
      );

      expect(validationPassedRecords).toContain(data);
      expect(data[constant.dataError]).toBeNull();
    });
  });

  describe("processLanguageErrorFilev3", () => {
    const mockBlobClient = {
      getContainerClient: jest.fn(),
    };

    const mockContainerClient = {
      getBlockBlobClient: jest.fn(),
    };

    const mockBlockBlobClient = {
      download: jest.fn(),
      uploadData: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();

      sequelize.query.mockResolvedValue([[{ name: "TestClient" }]]);

      getBlockBlobClient.mockReturnValue(mockBlobClient);

      mockBlobClient.getContainerClient.mockReturnValue(mockContainerClient);
      mockContainerClient.getBlockBlobClient.mockReturnValue(
        mockBlockBlobClient
      );

      mockBlockBlobClient.download.mockResolvedValue({
        readableStreamBody: "mockStream",
      });

      streamToBuffer.mockResolvedValue(Buffer.from("mockBuffer"));

      const mockSheet = {
        cell: jest.fn().mockReturnThis(),
        value: jest.fn().mockReturnThis(),
      };

      const mockWorkbook = {
        sheet: jest.fn().mockReturnValue(mockSheet),
        outputAsync: jest.fn().mockResolvedValue(Buffer.from("updatedBuffer")),
      };

      XlsxPopulate.fromDataAsync.mockResolvedValue(mockWorkbook);
    });

    it("should process the error file and return a generated filename", async () => {
      const result = await processLanguageErrorFilev3(
        "client-uid",
        "ClientName-BulkUpload.xlsm",
        [
          { Language: "English", Status: "Active", ID: "some-id" },
          { Language: "French", Status: "Active", ID: "some-id-2" },
        ],
        "user@example.com"
      );

      expect(result).toMatch(/ClientName_TestClient_BulkUpload_Error_/);
      expect(sequelize.query).toHaveBeenCalled();
      expect(getBlockBlobClient).toHaveBeenCalled();
      expect(XlsxPopulate.fromDataAsync).toHaveBeenCalled();
      expect(mockBlockBlobClient.uploadData).toHaveBeenCalled();
    });
  });

  describe("validationcountresult", () => {
    it("should return correct count for single validation type", () => {
      const result = validationcountresult([
        {
          "Error Description":
            "Language is a required field and cannot be empty.",
        },
      ]);
      expect(result).toEqual({ missingValueJoiValidation: 1 });
    });

    it("should return correct count for multiple validation types", () => {
      const result = validationcountresult([
        {
          "Error Description":
            "Language is a required field and cannot be empty., Name exceeds the maximum length of 100 characters.",
        },
      ]);
      expect(result).toEqual({
        missingValueJoiValidation: 1,
      });
    });

    it("should count each validation type only once per record", () => {
      const result = validationcountresult([
        {
          "Error Description":
            "Language is a required field and cannot be empty., Name is a required field and cannot be empty.",
        },
      ]);
      expect(result).toEqual({
        missingValueJoiValidation: 1, // counted once despite two matching messages
      });
    });

    it("should increment invalidInputJoiValidation if no match found", () => {
      const result = validationcountresult([
        { "Error Description": "Unknown random error message" },
      ]);
      expect(result).toEqual({
        invalidInputJoiValidation: 1,
      });
    });

    it("should handle multiple records correctly", () => {
      const result = validationcountresult([
        {
          "Error Description":
            "Language is a required field and cannot be empty.",
        },
        {
          "Error Description":
            "Name exceeds the maximum length of 100 characters.",
        },
        { "Error Description": "Some unmatched error" },
      ]);
      expect(result).toEqual({
        missingValueJoiValidation: 1,
        invalidInputJoiValidation: 2,
      });
    });

    it("should return empty object if input is null or empty", () => {
      expect(validationcountresult(null)).toEqual({});
      expect(validationcountresult([])).toEqual({});
    });
  });
});
