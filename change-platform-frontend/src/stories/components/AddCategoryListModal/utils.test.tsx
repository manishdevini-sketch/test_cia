import {
  applyFilters,
  flattenNestedData,
  getOptionsFromNestedLevel,
} from 'src/stories/components/AddCategoryListModal/utils';

describe('Verify the flattening of different nested arrays', () => {
  it('should flatten the array for one nested level', () => {
    // arrange
    const nestedArray = [
      {
        id: 'outer-1',
        name: 'Outer element',
        from: [
          {
            id: 'inner-1',
            name: 'Inner element',
          },
        ],
      },
    ];
    const mappingRule = {
      from: 'to',
    };

    // act
    const flattened = flattenNestedData(nestedArray, mappingRule, 'nameForOutermostLevel');

    // assert
    const expectedResult = [
      {
        id: 'outer-1',
        name: 'Outer element',
        filters: [],
      },
      {
        id: 'inner-1',
        name: 'Inner element',
        filters: [
          {
            filterKey: 'nameForOutermostLevel',
            filterValue: 'outer-1',
          },
        ],
      },
    ];
    expect(flattened).toStrictEqual(expectedResult);
  });

  it('should flatten the array for locations', () => {
    // arrange
    const nestedArray = [
      {
        id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
        name: 'Asia',
        lvl2: [
          {
            id: '2833329E-A620-41F6-B432-53346A60EA00',
            name: 'China',
            lvl3: [
              {
                id: 'ABDF5A9F-1BED-4ED7-BB19-3256A83CB065',
                name: 'Beijing',
              },
              {
                id: 'CBBDDAA4-6FB2-41FC-8F07-C45A1FC0FD1C',
                name: 'Shanghai',
              },
            ],
          },
          {
            id: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
            name: 'India',
            lvl3: [
              {
                id: '7C060C5B-47D5-455C-8D3F-54F41EDEEEC1',
                name: 'Mumbai',
              },
              {
                id: '7D1827A4-CE59-4E21-B58B-C96278211DFF',
                name: 'Delhi',
              },
            ],
          },
        ],
      },
      {
        id: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
        name: 'North America',
        lvl2: [
          {
            id: 'DA093B47-4009-4F4F-997E-BE078986A705',
            name: 'Canada',
            lvl3: [
              {
                id: 'C0C794B9-9E3B-48FA-8847-7A0B5EE54E24',
                name: 'Ontario',
              },
            ],
          },
          {
            id: 'B92CBC48-90A8-4B41-955F-DD8008A63822',
            name: 'Mexico',
            lvl3: [
              {
                id: '0F16E7C3-49E0-40D8-9A45-226D94F38D09',
                name: 'Mexico City',
              },
            ],
          },
          {
            id: '0FD6B759-35A4-446F-84AF-EB5854885E1A',
            name: 'USA',
            lvl3: [
              {
                id: 'B805566C-3971-47E1-917E-7A9E772632F1',
                name: 'Detroit',
              },
              {
                id: '34DEAC0E-DE7F-41FB-B6FA-BE79FB582F7A',
                name: 'Michigan',
              },
            ],
          },
        ],
      },
      {
        id: '8DE92DCA-F830-4ABC-A3DF-F6295036C82B',
        name: 'Africa',
        lvl2: [
          {
            id: '71AFF0EE-487F-42EC-A9CF-8D1496BCF4B8',
            name: 'Nigeria',
            lvl3: [
              {
                id: 'B22B0752-A89D-4633-B5B6-E8D757336548',
                name: 'Abuja',
              },
            ],
          },
        ],
      },
    ];
    const mappingRule = {
      lvl2: 'level_2',
      lvl3: 'level_3',
    };

    // act
    const flattened = flattenNestedData(nestedArray, mappingRule, 'level_1');

    // assert
    const expectedResult = [
      {
        id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
        name: 'Asia',
        filters: [],
      },
      {
        id: '2833329E-A620-41F6-B432-53346A60EA00',
        name: 'China',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
        ],
      },
      {
        id: 'ABDF5A9F-1BED-4ED7-BB19-3256A83CB065',
        name: 'Beijing',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: '2833329E-A620-41F6-B432-53346A60EA00',
          },
        ],
      },
      {
        id: 'CBBDDAA4-6FB2-41FC-8F07-C45A1FC0FD1C',
        name: 'Shanghai',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: '2833329E-A620-41F6-B432-53346A60EA00',
          },
        ],
      },
      {
        id: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
        name: 'India',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
        ],
      },
      {
        id: '7C060C5B-47D5-455C-8D3F-54F41EDEEEC1',
        name: 'Mumbai',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
          },
        ],
      },
      {
        id: '7D1827A4-CE59-4E21-B58B-C96278211DFF',
        name: 'Delhi',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
          },
        ],
      },
      {
        id: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
        name: 'North America',
        filters: [],
      },
      {
        id: 'DA093B47-4009-4F4F-997E-BE078986A705',
        name: 'Canada',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
        ],
      },
      {
        id: 'C0C794B9-9E3B-48FA-8847-7A0B5EE54E24',
        name: 'Ontario',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
          {
            filterKey: 'level_2',
            filterValue: 'DA093B47-4009-4F4F-997E-BE078986A705',
          },
        ],
      },
      {
        id: 'B92CBC48-90A8-4B41-955F-DD8008A63822',
        name: 'Mexico',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
        ],
      },
      {
        id: '0F16E7C3-49E0-40D8-9A45-226D94F38D09',
        name: 'Mexico City',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
          {
            filterKey: 'level_2',
            filterValue: 'B92CBC48-90A8-4B41-955F-DD8008A63822',
          },
        ],
      },
      {
        id: '0FD6B759-35A4-446F-84AF-EB5854885E1A',
        name: 'USA',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
        ],
      },
      {
        id: 'B805566C-3971-47E1-917E-7A9E772632F1',
        name: 'Detroit',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
          {
            filterKey: 'level_2',
            filterValue: '0FD6B759-35A4-446F-84AF-EB5854885E1A',
          },
        ],
      },
      {
        id: '34DEAC0E-DE7F-41FB-B6FA-BE79FB582F7A',
        name: 'Michigan',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
          {
            filterKey: 'level_2',
            filterValue: '0FD6B759-35A4-446F-84AF-EB5854885E1A',
          },
        ],
      },
      {
        id: '8DE92DCA-F830-4ABC-A3DF-F6295036C82B',
        name: 'Africa',
        filters: [],
      },
      {
        id: '71AFF0EE-487F-42EC-A9CF-8D1496BCF4B8',
        name: 'Nigeria',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '8DE92DCA-F830-4ABC-A3DF-F6295036C82B',
          },
        ],
      },
      {
        id: 'B22B0752-A89D-4633-B5B6-E8D757336548',
        name: 'Abuja',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '8DE92DCA-F830-4ABC-A3DF-F6295036C82B',
          },
          {
            filterKey: 'level_2',
            filterValue: '71AFF0EE-487F-42EC-A9CF-8D1496BCF4B8',
          },
        ],
      },
    ];
    expect(flattened).toStrictEqual(expectedResult);
  });
});

describe('Verify retrieving options list from flattened array', () => {
  it('should take a flat array and return a list of all options at certain depth', () => {
    // arrange
    const flattenedArray = [
      {
        id: 'outer-1',
        name: 'Outer element',
        filters: [],
      },
      {
        id: 'inner-1',
        name: 'Inner element',
        filters: [
          {
            filterKey: 'nameForOutermostLevel',
            filterValue: 'outer-1',
          },
        ],
      },
    ];

    // act
    const options = getOptionsFromNestedLevel(flattenedArray, 1);

    // assert
    const expectedResult = [
      {
        id: 'inner-1',
        name: 'Inner element',
        value: 'inner-1',
      },
    ];
    expect(options).toStrictEqual(expectedResult);
  });
});

describe('apply filters to list of options', () => {
  it('should return the same object if filters are empty', () => {
    // arrange
    const filters = [];
    const options = [
      {
        id: 'outer-1',
        name: 'Outer element',
        filters: [],
      },
      {
        id: 'inner-1',
        name: 'Inner element',
        filters: [
          {
            filterKey: 'nameForOutermostLevel',
            filterValue: 'outer-1',
          },
        ],
      },
    ];

    // act
    const filteredOptions = applyFilters(filters, options);

    // assert
    const expectedResult = options;
    expect(filteredOptions).toStrictEqual(expectedResult);
  });

  it('should return the same object if filters are null', () => {
    // arrange
    const filters = null;
    const options = [
      {
        id: 'outer-1',
        name: 'Outer element',
        filters: [],
      },
      {
        id: 'inner-1',
        name: 'Inner element',
        filters: [
          {
            filterKey: 'nameForOutermostLevel',
            filterValue: 'outer-1',
          },
        ],
      },
    ];

    // act
    const filteredOptions = applyFilters(filters, options);

    // assert
    const expectedResult = options;
    expect(filteredOptions).toStrictEqual(expectedResult);
  });

  it('should filter out values combining the logical and', () => {
    // arrange
    const filters = [
      {
        filterOption: 'level_1',
        filterValue: { name: 'Asia', value: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5' },
      },
    ];
    const options = [
      {
        id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
        name: 'Asia',
        filters: [],
      },
      {
        id: '2833329E-A620-41F6-B432-53346A60EA00',
        name: 'China',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
        ],
      },
      {
        id: 'ABDF5A9F-1BED-4ED7-BB19-3256A83CB065',
        name: 'Beijing',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: '2833329E-A620-41F6-B432-53346A60EA00',
          },
        ],
      },
      {
        id: 'CBBDDAA4-6FB2-41FC-8F07-C45A1FC0FD1C',
        name: 'Shanghai',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: '2833329E-A620-41F6-B432-53346A60EA00',
          },
        ],
      },
      {
        id: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
        name: 'India',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
        ],
      },
      {
        id: '7C060C5B-47D5-455C-8D3F-54F41EDEEEC1',
        name: 'Mumbai',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
          },
        ],
      },
      {
        id: '7D1827A4-CE59-4E21-B58B-C96278211DFF',
        name: 'Delhi',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
          },
        ],
      },
      {
        id: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
        name: 'North America',
        filters: [],
      },
      {
        id: 'DA093B47-4009-4F4F-997E-BE078986A705',
        name: 'Canada',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
        ],
      },
      {
        id: 'C0C794B9-9E3B-48FA-8847-7A0B5EE54E24',
        name: 'Ontario',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
          },
          {
            filterKey: 'level_2',
            filterValue: 'DA093B47-4009-4F4F-997E-BE078986A705',
          },
        ],
      },
    ];

    // act
    const filteredOptions = applyFilters(filters, options);

    // assert
    const expectedResult = [
      {
        id: '2833329E-A620-41F6-B432-53346A60EA00',
        name: 'China',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
        ],
      },
      {
        id: 'ABDF5A9F-1BED-4ED7-BB19-3256A83CB065',
        name: 'Beijing',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: '2833329E-A620-41F6-B432-53346A60EA00',
          },
        ],
      },
      {
        id: 'CBBDDAA4-6FB2-41FC-8F07-C45A1FC0FD1C',
        name: 'Shanghai',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: '2833329E-A620-41F6-B432-53346A60EA00',
          },
        ],
      },
      {
        id: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
        name: 'India',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
        ],
      },
      {
        id: '7C060C5B-47D5-455C-8D3F-54F41EDEEEC1',
        name: 'Mumbai',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
          },
        ],
      },
      {
        id: '7D1827A4-CE59-4E21-B58B-C96278211DFF',
        name: 'Delhi',
        filters: [
          {
            filterKey: 'level_1',
            filterValue: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
          },
          {
            filterKey: 'level_2',
            filterValue: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
          },
        ],
      },
    ];
    expect(filteredOptions).toStrictEqual(expectedResult);
  });
});
