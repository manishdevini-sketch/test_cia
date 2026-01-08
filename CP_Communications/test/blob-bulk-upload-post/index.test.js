jest.mock("../../controller/CommunicationUploadController", () => ({
    bulkUploadDataBlobScheduler: jest.fn(),
  }));
  
  const { bulkUploadDataBlobScheduler } = require("../../controller/CommunicationUploadController");
  
  describe("Test Case for blob-bulk-upload-post", () => {
    let context;
    let myBlob;
  
    beforeEach(() => {
      context = {
        bindingData: {
          name: "test-upload-file.xlsx",
        },
        log: {
          error: jest.fn(),
          info: jest.fn(),
          warn: jest.fn(),
          verbose: jest.fn(),
        },
        done: jest.fn(),
      };
  
      myBlob = Buffer.from("dummy file data");
  
      jest.spyOn(console, "log").mockImplementation(() => {});
      jest.spyOn(console, "time").mockImplementation(() => {});
      jest.spyOn(console, "timeEnd").mockImplementation(() => {});
    });
  
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    const handler = require("../../blob-bulk-upload-post/index.js");
  
    it("should trigger blob upload and call bulkUploadDataBlobScheduler", async () => {
      bulkUploadDataBlobScheduler.mockResolvedValueOnce();
  
      await handler(context, myBlob);
  
      expect(console.log).toHaveBeenCalledWith("triggered blob-bulk-upload-post");
      expect(console.log).toHaveBeenCalledWith("fileName:", "test-upload-file.xlsx");
      expect(console.time).toHaveBeenCalledWith("bulkUploadDataBlobScheduler");
      expect(console.timeEnd).toHaveBeenCalledWith("bulkUploadDataBlobScheduler");
      expect(bulkUploadDataBlobScheduler).toHaveBeenCalledWith(context, "test-upload-file.xlsx");
    });
  
  
    it("should extract correct fileName from bindingData", async () => {
      context.bindingData.name = "blob-file-123.csv";
      bulkUploadDataBlobScheduler.mockResolvedValueOnce();
  
      await handler(context, myBlob);
  
      expect(bulkUploadDataBlobScheduler).toHaveBeenCalledWith(context, "blob-file-123.csv");
    });
  
    it("should work even if myBlob is empty", async () => {
      myBlob = Buffer.from("");
      bulkUploadDataBlobScheduler.mockResolvedValueOnce();
  
      await handler(context, myBlob);
  
      expect(bulkUploadDataBlobScheduler).toHaveBeenCalledWith(context, "test-upload-file.xlsx");
    });
  

  });
  