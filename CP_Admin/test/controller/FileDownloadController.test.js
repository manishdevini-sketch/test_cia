jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
}));

const { executeQuery } = require("../../config/mssqldatabase");

const {
  CustomError
} = require("@cp/common");

const {
  fileUpload,
  fileUploadStatus,
  fileStatus,
  updateFileProcessingDetailStatus,
  updateCiCommSgNotificationStatus,
  getNotificationStatus,
} = require("../../controller/FileDownloadController");

const sql = require("mssql");


describe("FileDownloadController", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario fileUpload", async () => {
    const req = {
      jsonData: {
        "clientId": "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",
        "status": "Draft",
        "fileName": "bph Project cat_20-Mar-2025_15-21.csv",
        "topic": "BUSINESSPROCESSHIERARCHY"
      },
      userInfoId: "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
    }

    const mockResult = [{
      adminFileProcessingDetailId: "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
    }
    ];
    executeQuery.mockResolvedValue(mockResult);
    const res = await fileUpload(req);
    expect(res).toHaveProperty('adminFileProcessingDetailId');
  });


  it("Success Scenario fileUpload- update", async () => {
    const req = {
      jsonData: {
        "clientId": "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",
        "status": "Completed",
        "fileName": "bph Project cat_20-Mar-2025_15-21.csv",
        "topic": "BUSINESSPROCESSHIERARCHY"
      },
      userInfoId: "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
    }

    const mockResult = [{
      message: "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
    }
    ];
    executeQuery.mockResolvedValue(mockResult);
    const res = await fileUpload(req);
    expect(res).toHaveProperty('message');
  });

  it("fileUpload - Catch Block Error Handling", async () => {
    executeQuery.mockResolvedValue();
    await expect(fileUpload('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC')).rejects.toThrow(CustomError);
  });

  it("Success Scenario fileUploadStatus", async () => {
    const mockResult = [
      {
        "AdminFileProcessingDetailUId": "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
        "Status": "Draft",
        "ProgressIndicator": "Validating",
      }
    ];
    executeQuery.mockResolvedValue(mockResult);
    const res = await fileUploadStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC',
      'Location', '6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC');
    expect(res).toHaveProperty('status');
  });

  it("Success Scenario fileUploadStatus- failed", async () => {
    const mockResult = [
      {
        "AdminFileProcessingDetailUId": "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
        "Status": "Failed",
        "ProgressIndicator": "Validating",
      }
    ];
    executeQuery.mockResolvedValue(mockResult);
    const res = await fileUploadStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC',
      'Location', '6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC');
    expect(res).toHaveProperty('status');
  });

  it("fileUploadStatus - Catch Block Error Handling", async () => {
    executeQuery.mockResolvedValue();
    await expect(fileUploadStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC')).rejects.toThrow(CustomError);
  });

  it("Success Scenario updateFileProcessingDetailStatus", async () => {
    const mockResult = [
      {
        "AdminFileProcessingDetailUId": "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
        "Status": "Seen",
      }
    ];
    executeQuery.mockResolvedValue(mockResult);
    const res = await updateFileProcessingDetailStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC',
      'Seen', 'Location');
    expect(res).toHaveProperty('message');
  });

  it("updateFileProcessingDetailStatus - Catch Block Error Handling", async () => {
    executeQuery.mockResolvedValue();
    await expect(updateFileProcessingDetailStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC')).rejects.toThrow(CustomError);
  });


  it("Success Scenario getNotificationStatus", async () => {
    const mockResult = [
      {
        "Name": "T240686.02.EE",
        "EmailId": "T240686.02.EE@accenture.com",
        "FileProcessingDetailId": "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
        "ProjectId": "3415BB37-867A-4E7B-9C48-8C5A06C70768",
        "Status": "Completed",
        "Topic": "COMMUNICATION",
        "CreatedBy": "C1EC855E-1DEB-4C1D-8BF8-E9911A2C6CB6",
        "ModifiedOn": "2025-01-06T17:17:22.807Z"
      }
    ];
    executeQuery.mockResolvedValue(mockResult);
    const res = await getNotificationStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC');
    expect(res).toHaveProperty('name');
  });

  it("getNotificationStatus - Catch Block Error Handling", async () => {
    executeQuery.mockResolvedValue();
    await expect(getNotificationStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC')).rejects.toThrow(CustomError);

  });

  it("Success Scenario updateCiCommSgNotificationStatus", async () => {
    const mockResult = [
      {
        "FileProcessingDetailUId": "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC",
        "NotificationStatus": "Seen",
      }
    ];
    executeQuery.mockResolvedValue(mockResult);
    const res = await updateCiCommSgNotificationStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC',
      '6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC', 'COMMUNICATION');
    expect(res).toHaveProperty('message');
  });

  it("updateCiCommSgNotificationStatus - Catch Block Error Handling", async () => {
    executeQuery.mockResolvedValue();
    await expect(updateCiCommSgNotificationStatus('6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC')).rejects.toThrow(CustomError);
  });
  
});


describe("FileDownloadController - fileStatus", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  const projectId = "6DCBB3C2-63E4-4DB5-B2A2-CB27920977AC";
  const userInfoId = "3415BB37-867A-4E7B-9C48-8C5A06C70768";

  it("should return all statuses for Draft/Completed type", async () => {
    // First call: stakeholder
    // Second call: changeimpact
    // Third call: communications
    executeQuery
      .mockResolvedValueOnce([
        { Status: "Draft", FileProcessingDetailUId: "ID1", CreatedBy: "UserA" }
      ])
      .mockResolvedValueOnce([
        { Status: "Completed", FileProcessingDetailUId: "ID2", CreatedBy: "UserB" }
      ])
      .mockResolvedValueOnce([
        { Status: "InProgress", FileProcessingDetailUId: "ID3", CreatedBy: "UserC" }
      ]);

    const res = await fileStatus(projectId, userInfoId);

    expect(res.stakeholder.status).toBe("Draft");
    expect(res.changeimpact.status).toBe("Completed");
    expect(res.communications.status).toBe("InProgress");
  });

  it("should return Failed response with error details", async () => {
    const mockFailedResponse = {
      Status: "Failed",
      errorfile: "error.csv",
      SuccessRecordsCount: 2,
      FailedRecordsCount: 3,
      FileProcessingDetailUId: "FAILED-ID"
    };

    executeQuery
      .mockResolvedValueOnce([mockFailedResponse])
      .mockResolvedValueOnce([mockFailedResponse])
      .mockResolvedValueOnce([mockFailedResponse]);

    const res = await fileStatus(projectId, userInfoId);

    expect(res.stakeholder.status).toBe("Failed");
    expect(res.stakeholder.errorFileName).toBe("error.csv");

    expect(res.changeimpact.status).toBe("Failed");
    expect(res.communications.status).toBe("Failed");
  });

  it("should return nulls when no records are found", async () => {
    executeQuery
      .mockResolvedValueOnce([]) // stakeholder
      .mockResolvedValueOnce([]) // changeimpact
      .mockResolvedValueOnce([]); // communications

    const res = await fileStatus(projectId, userInfoId);

    expect(res.stakeholder).toBeNull();
    expect(res.changeimpact).toBeNull();
    expect(res.communications).toBeNull();
  });

  it("should throw a CustomError if stakeholder query fails", async () => {
    executeQuery
      .mockRejectedValueOnce(new Error("DB error")) // stakeholder
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);

    await expect(fileStatus(projectId, userInfoId)).rejects.toThrow("DB error");
  });

});



