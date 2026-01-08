const {
    isJSONValid,
    transformKeys,
    parseJSON,
    getClientLabels,
    hasValidDate,
    calculateOffsetFromUtc,
    convertUtcToLocal
  } = require('../../utils/utlis');
const ClientLabelMapping = require("../../model/ClientLabelMapping");
const { LOCATION_LEVEL, StakeholderGroup } = require("../../config/constant");
const { isEmpty } = require('lodash');
const moment = require('moment');

jest.mock("../../model/ClientLabelMapping", () => ({
  findAll: jest.fn()
}));

describe('getClientLabels Function', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return labels object when all required fields are present', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: LOCATION_LEVEL.Location1, LabelName: "Location 1" },
      { Field: LOCATION_LEVEL.Location2, LabelName: "Location 2" },
      { Field: LOCATION_LEVEL.Location3, LabelName: "Location 3" },
      { Field: StakeholderGroup.STAKEHOLDER_GROUP_FIELD, LabelName: "Stakeholder Group" },
      { Field: StakeholderGroup.LEVEL1, LabelName: "Level 1" },
      { Field: StakeholderGroup.LEVEL2, LabelName: "Level 2" },
      { Field: StakeholderGroup.LEVEL3, LabelName: "Level 3" }
    ]);

    const clientId = "some-client-id";
    const labels = await getClientLabels(clientId);

    expect(labels).toEqual({
      [LOCATION_LEVEL.Location1]: "Location 1",
      [LOCATION_LEVEL.Location2]: "Location 2",
      [LOCATION_LEVEL.Location3]: "Location 3",
      [StakeholderGroup.STAKEHOLDER_GROUP_FIELD]: "Stakeholder Group",
      [StakeholderGroup.LEVEL1]: "Level 1",
      [StakeholderGroup.LEVEL2]: "Level 2",
      [StakeholderGroup.LEVEL3]: "Level 3"
    });
  });

  test('should throw an error when no labels are found', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([]);

    const clientId = "some-client-id";

    await expect(getClientLabels(clientId)).rejects.toThrow('No Labels Found!');
  });

  test('should throw an error when some required fields are missing', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: LOCATION_LEVEL.Location1, LabelName: "Location 1" },
      { Field: LOCATION_LEVEL.Location2, LabelName: "Location 2" }
    ]);

    const clientId = "some-client-id";

    await expect(getClientLabels(clientId)).rejects.toThrow('Missing Labels!');
  });
});


describe('Utility Functions', () => {
  describe('getClientLabels', () => {
    it('should return labels when all required fields are present', async () => {
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: LOCATION_LEVEL.Location1, LabelName: 'Location 1' },
        { Field: LOCATION_LEVEL.Location2, LabelName: 'Location 2' },
        { Field: LOCATION_LEVEL.Location3, LabelName: 'Location 3' },
        { Field: StakeholderGroup.STAKEHOLDER_GROUP_FIELD, LabelName: 'Stakeholder Group' },
        { Field: StakeholderGroup.LEVEL1, LabelName: 'Level 1' },
        { Field: StakeholderGroup.LEVEL2, LabelName: 'Level 2' },
        { Field: StakeholderGroup.LEVEL3, LabelName: 'Level 3' },
      ]);

      const labels = await getClientLabels('some-client-id');
      expect(labels).toEqual({
        [LOCATION_LEVEL.Location1]: 'Location 1',
        [LOCATION_LEVEL.Location2]: 'Location 2',
        [LOCATION_LEVEL.Location3]: 'Location 3',
        [StakeholderGroup.STAKEHOLDER_GROUP_FIELD]: 'Stakeholder Group',
        [StakeholderGroup.LEVEL1]: 'Level 1',
        [StakeholderGroup.LEVEL2]: 'Level 2',
        [StakeholderGroup.LEVEL3]: 'Level 3',
      });
    });

    it('should throw an error when no labels are found', async () => {
      ClientLabelMapping.findAll.mockResolvedValue([]);

      await expect(getClientLabels('some-client-id')).rejects.toThrow('No Labels Found!');
    });

    it('should throw an error when some required fields are missing', async () => {
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: LOCATION_LEVEL.Location1, LabelName: 'Location 1' },
        { Field: LOCATION_LEVEL.Location2, LabelName: 'Location 2' },
      ]);

      await expect(getClientLabels('some-client-id')).rejects.toThrow('Missing Labels!');
    });
  });

  describe('transformKeys', () => {
    it('should remove spaces and slashes from keys', () => {
      const obj = { 'key 1': 'value1', 'key/2': 'value2' };
      const transformed = transformKeys(obj);
      expect(transformed).toEqual({ 'key1': 'value1', 'key2': 'value2' });
    });

    it('should remove data inside round brackets from keys', () => {
      const obj = { 'key(1)': 'value1', 'key(2)': 'value2' };
      const transformed = transformKeys(obj);
      expect(transformed).toEqual({ 'key': 'value1', 'key': 'value2' });
    });
  });

  describe('isJSONValid', () => {
    it('should return true for valid JSON string', () => {
      expect(isJSONValid('{"key": "value"}')).toBe(true);
    });

    it('should return false for invalid JSON string', () => {
      expect(isJSONValid('{"key": "value"')).toBe(false);
    });
  });

  describe('parseJSON', () => {
    it('should parse valid JSON string', () => {
      expect(parseJSON('{"key": "value"}')).toEqual({ key: 'value' });
    });

    it('should return null for invalid JSON string', () => {
      expect(parseJSON('{"key": "value"')).toBeNull();
    });
  });

  describe('hasValidDate', () => {
    it('should return true for valid date', () => {
      expect(hasValidDate('2023-10-10T00:00:00.000Z')).toBe(true);
    });

    it('should return false for invalid date', () => {
      expect(hasValidDate('invalid-date')).toBe(false);
    });
  });

  describe('calculateOffsetFromUtc', () => {
    it('should calculate offset from UTC', () => {
      const offset = calculateOffsetFromUtc('2023-10-10T12:00:00Z');
      expect(offset).toMatch(/^[+-]\d{2}:\d{2}$/);
    });
  });

  describe('convertUtcToLocal', () => {
    it('should convert UTC to local time', () => {
      const localTime = convertUtcToLocal('2023-10-10T12:00:00Z', '+05:30');
      expect(localTime).toBe('2023-10-10T17:30:00');
    });

    it('should throw an error for invalid offset format', () => {
      expect(() => convertUtcToLocal('2023-10-10T12:00:00Z', 'invalid-offset')).toThrow('Invalid offset format. Expected format is ±hh:mm.');
    });
  });
});