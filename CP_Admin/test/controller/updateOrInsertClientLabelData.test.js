jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const {  updateOrInsertClientLabelData, } = require("../../controller/AdminController");
const ClientLabelMapping = require("../../model/ClientLabelMapping");

jest.spyOn(ClientLabelMapping, "destroy");
jest.spyOn(ClientLabelMapping, "create");

ClientLabelMapping.create.mockReturnValue("Success");
ClientLabelMapping.destroy.mockReturnValue(1);

describe("Test Case for ClientLabelInsertUpdate Controller Func", () => {
  let body = [{
    "clientId" :2,
    "field":"SubBusinessArea",
    "label" :"SBA"
  }]
  it("Success Scenario", async () => {
    let res = await updateOrInsertClientLabelData(body);
    expect(res).toBe("Success");
  });

  it("Catch Block Error Handling", async () => {
    const mockError = new Error('Internal error occured');
    ClientLabelMapping.create.mockRejectedValue(mockError);
    await expect(updateOrInsertClientLabelData(body)).rejects.toThrowError(Error);
});

});
