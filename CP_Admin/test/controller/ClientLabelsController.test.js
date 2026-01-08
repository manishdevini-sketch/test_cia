jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
const { getClientLabels } = require("../../controller/ClientLabelsController");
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

describe('ClientLabelController', () => {
    it('Success Scenario getting client labels', async() =>{
        const mockResult = [
            { Field: "Level01", LabelName: "Level 1" },
            { Field: "Level02", LabelName: "Level 2" },
            { Field: "Level03", LabelName: "Level 3" },
            { Field: "Level04", LabelName: "Level 4 (Stakeholder Group)" },
            { Field: "Location1", LabelName: "Country" },
            { Field: "Location2", LabelName: "Region" },
            { Field: "Location3", LabelName: "Site" },
            { Field: "ProcessLevel1", LabelName: "Process Order1" },
            { Field: "ProcessLevel2", LabelName: "Process Order2" },
            { Field: "ProcessLevel3", LabelName: "Process Order3" },
        ]
        sequelize.query.mockResolvedValue(mockResult);

        const res = await getClientLabels('91455f40-9b26-4705-a189-0218e6051730');
        expect(res).toHaveProperty("Level01");
        expect(res).toHaveProperty("Level02");
        expect(res).toHaveProperty("Level03");
    })

    it('Negative Scenario missing client labels', async() =>{
        const mockResult = [
            { Field: "Level02", LabelName: "Level 2" },
            { Field: "Level03", LabelName: "Level 3" },
            { Field: "Level04", LabelName: "Level 4 (Stakeholder Group)" },
            { Field: "Location1", LabelName: "Country" },
            { Field: "Location2", LabelName: "Region" },
            { Field: "Location3", LabelName: "Site" },
            { Field: "ProcessLevel1", LabelName: "Process Order1" },
            { Field: "ProcessLevel2", LabelName: "Process Order2" },
            { Field: "ProcessLevel3", LabelName: "Process Order3" },
        ]
        sequelize.query.mockResolvedValue(mockResult);
        await expect(getClientLabels('91455f40-9b26-4705-a189-0218e6051730')).rejects.toThrow(Error);
    })
})