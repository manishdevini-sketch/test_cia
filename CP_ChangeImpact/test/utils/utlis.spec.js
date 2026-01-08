
const {
  transformKeys,
  isCSVFilename,
  isJSONValid,
  getNotesValue
} = require("../../utils/utlis");
const ClientLabelMapping = require('../../models/ClientLabelMapping')

jest.mock('../../models/ClientLabelMapping', () => ({
  findAll: jest.fn(),
}))

describe("transformKeys", () => {
  let obj;

  beforeEach(() => {
  
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ])
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should remove spaces, slashes, colons, and hyphens from keys", () => {
    obj = {
      "key 1": [],
      "key/2": [],
      "key-3": [],
      "key:4": [],
    };
    const result = transformKeys(obj);
    expect(result).toEqual({
      key1: [],
      key2: [],
      key3: [],
      key4: [],
    });
  });

  it("should remove parentheses and anything in it from keys", () => {
    obj = {
      "key1(1)": [],
      "key2(a)": [],
    };
    const result = transformKeys(obj);
    expect(result).toEqual({ key1: [], key2: [] });
  });
});

describe("isCSVFilename", () => {
  let helpers;

  beforeEach(() => {
    helpers = {
      error: jest.fn(),
    };
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ])
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return the value for valid .csv file extension", () => {
    const result = isCSVFilename("example.csv", helpers);

    expect(helpers.error).not.toHaveBeenCalled();
    expect(result).toEqual("example.csv");
  });

  it("should return error for non-string input", () => {
    const result = isCSVFilename(1, helpers);

    expect(helpers.error).toHaveBeenCalledWith("any.invalid");
    expect(result).toBeUndefined();
  });

  it("should return error for non-.csv file extension", () => {
    const result = isCSVFilename("example.txt", helpers);

    expect(helpers.error).toHaveBeenCalledWith("any.invalid");
    expect(result).toBeUndefined();
  });
});

describe("isJSONValid", () => {
  beforeEach(() => {
  
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ])
  });
  it("should return true for valid JSON string", () => {
    const input = '{"key": "value"}';
    const result = isJSONValid(input);
    expect(result).toEqual(true);
  });

  it("should return false for invalid JSON string", () => {
    const input = '{key: "value"}';
    const result = isJSONValid(input);
    expect(result).toEqual(false);
  });

  it("should return false for non-string input", () => {
    const input = {};
    const result = isJSONValid(input);
    expect(result).toEqual(false);
  });
});


describe('getNotesValue', () => {
  it('should convert noteText with \\n to actual new lines', () => {
    const notes = [
      { noteText: 'Test\\nline' },
      { noteText: 'Test\\nNote' },
    ];
    
    const expected = [
      { noteText: 'Test\nline' },
      { noteText: 'Test\nNote' },
    ];
    
    expect(getNotesValue(notes)).toEqual(expected);
  });

  it('should return the same noteText if it is not a string', () => {
    const notes = [
      { noteText: 123 },
      { noteText: true },
      { noteText: null },
    ];
    
    const expected = [
      { noteText: 123 },
      { noteText: true },
      { noteText: null },
    ];
    
    expect(getNotesValue(notes)).toEqual(expected);
  });

  it('should return null if notes are not provided', () => {
    expect(getNotesValue(null)).toBeNull();
    expect(getNotesValue(undefined)).toBeNull();
  });

  it('should handle an empty array of notes', () => {
    expect(getNotesValue([])).toEqual([]);
  });

  it('should not modify other properties of the note', () => {
    const notes = [
      { noteText: 'Test\\nline', author: 'User1' },
    ];
    
    const expected = [
      { noteText: 'Test\nline', author: 'User1' },
    ];
    
    expect(getNotesValue(notes)).toEqual(expected);
  });
});
