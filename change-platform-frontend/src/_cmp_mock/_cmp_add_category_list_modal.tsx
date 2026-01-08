import { IOption } from 'src/@types/option';

// this is the mock data coming from /admin/v2/master-data in the [data.orgLevels] field
export const MOCK_DATA_ORGANIZATIONS = [
  {
    id: '98025E90-F7CC-40E1-8B2C-0B25DC05997C',
    name: 'IT Department',
    lvl2: [
      {
        id: '80DFE114-EC54-4A15-94A5-7D32E6BCE328',
        name: 'IT Leadership',
        lvl3: [
          {
            id: 'one',
            name: 'Network Administrators office',
            lvl4: [
              {
                id: 'diff-1',
                name: 'Different IDs same name',
              },
              {
                id: 'same',
                name: 'CTO (same id, two sub-business areas)',
              },
              {
                id: 'same-across-sub-business-areas',
                name: 'CXO (same id, two sub-business areas)',
              },
              {
                id: 'something-really-long-shg',
                name: 'An extremely long stakeholder group name that spans over more than two lines because it is so long and uses a lot of characters to reach the limit of the ellipsis of what we allow to be displayed in the frontend for testing purposes.',
              },
            ],
          },
          {
            id: 'two',
            name: 'Some other sub business area',
            lvl4: [
              {
                id: 'diff-2',
                name: 'Different IDs same name',
              },
              {
                id: 'shgWithPersona',
                name: 'ShG with associated persona',
                personas: [
                  {
                    id: 'persona-1',
                    name: 'Some Persona (Persona Test)',
                  },
                ],
              },
              // requirement: this is possible and should be deduped in the frontend
              {
                id: 'same',
                name: 'CTO (same id, two sub-business areas)',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'finance-dep',
    name: 'Finance Department',
    lvl2: [
      {
        id: 'finance-leader',
        name: 'Finance Leadership',
        lvl3: [
          {
            id: 'budget-off',
            name: 'Budgeting Office',
            lvl4: [
              {
                id: 'some-budgeting-shg',
                name: 'Some Stakeholder in Budgeting',
              },
              {
                id: 'some-other-budgeting-shg',
                name: 'Second Stakeholder in Budgeting',
              },
            ],
          },
          {
            id: 'something-really-long',
            name: 'An extremely long sub-business area name that spans over more than two lines because it is so long and uses a lot of characters to reach the limit of the ellipsis of what we allow to be displayed in the frontend for testing purposes.',
            lvl4: [
              {
                id: 'something-random',
                name: 'Annother random SHG',
              },
            ],
          },
          {
            id: 'budget-sub-business-area',
            name: 'Some other budget sub business area',
            lvl4: [
              {
                id: 'diff-something-else',
                name: 'Different IDs same name',
              },
              {
                id: 'diffShgWithOtherPersona',
                name: 'Special other persona',
                personas: [
                  {
                    id: 'persona-2',
                    name: 'Other Persona (Persona Test2)',
                  },
                ],
              },
              {
                id: 'same-across-sub-business-areas',
                name: 'CXO (same id, two sub-business areas)',
              },
            ],
          },
        ],
      },
    ],
  },
];

// Q: what happens if org has set up locations to level 3: are all level 3s filled with data or just some?
// A: in onboarding process, one level is mandatory, the other two are optional.
// hence, it may be possible to omit levels on some
// this is the mock data coming from /admin/v2/master-data in the [data.locations] field
export const MOCK_DATA_LOCATIONS = [
  {
    id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
    name: 'Asia',
    level2: [
      {
        id: '2833329E-A620-41F6-B432-53346A60EA00',
        name: 'China',
        level3: [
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
        level3: [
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
      {
        id: 'test-4',
        name: 'Thailand',
        level3: [
          {
            id: 'testing-really-long-city-name',
            name: 'Krung Thep Mahanakhon Amon Rattanakosin Mahinthara Ayuthaya Mahadilok Phop Noppharat Ratchathani Burirom Udomratchaniwet Mahasathan Amon Piman Awatan Sathit Sakkathattiya Witsanukam Prasit (Bangkok)',
          },
        ],
      },
    ],
  },
  {
    id: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
    name: 'North America',
    level2: [
      {
        id: 'DA093B47-4009-4F4F-997E-BE078986A705',
        name: 'Canada',
        level3: [
          {
            id: 'C0C794B9-9E3B-48FA-8847-7A0B5EE54E24',
            name: 'Ontario',
          },
        ],
      },
      {
        id: 'B92CBC48-90A8-4B41-955F-DD8008A63822',
        name: 'Mexico',
        level3: [
          {
            id: '0F16E7C3-49E0-40D8-9A45-226D94F38D09',
            name: 'Mexico City',
          },
        ],
      },
      {
        id: '0FD6B759-35A4-446F-84AF-EB5854885E1A',
        name: 'USA',
        level3: [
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
    level2: [
      {
        id: '71AFF0EE-487F-42EC-A9CF-8D1496BCF4B8',
        name: 'Nigeria',
        level3: [
          {
            id: 'B22B0752-A89D-4633-B5B6-E8D757336548',
            name: 'Abuja',
          },
        ],
      },
    ],
  },
  {
    id: 'test-1',
    name: 'Europe',
    level2: [
      {
        id: 'test-2',
        name: 'Whales',
        level3: [
          {
            id: 'testing-long-city-name',
            name: 'Llanfairowllgwyngyllgogerychwyrndrobwllllantysiliogogogoch',
          },
        ],
      },
    ],
  },
  {
    id: 'test-no-countries-no-cities',
    name: 'Antarctica',
  },
];

export const MOCK_DATA_LOCATIONS_TWO_LEVELS = [
  {
    id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
    name: 'Asia',
    level2: [
      {
        id: '2833329E-A620-41F6-B432-53346A60EA00',
        name: 'China',
      },
      {
        id: 'B8957431-7B4D-4049-B524-7D1C8D7160CA',
        name: 'India',
      },
      {
        id: 'test-4',
        name: 'Thailand',
      },
    ],
  },
  {
    id: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
    name: 'North America',
    level2: [
      {
        id: 'DA093B47-4009-4F4F-997E-BE078986A705',
        name: 'Canada',
      },
      {
        id: 'B92CBC48-90A8-4B41-955F-DD8008A63822',
        name: 'Mexico',
      },
      {
        id: '0FD6B759-35A4-446F-84AF-EB5854885E1A',
        name: 'USA',
      },
    ],
  },
  {
    id: '8DE92DCA-F830-4ABC-A3DF-F6295036C82B',
    name: 'Africa',
    level2: [
      {
        id: '71AFF0EE-487F-42EC-A9CF-8D1496BCF4B8',
        name: 'Nigeria',
      },
    ],
  },
  {
    id: 'test-1',
    name: 'Europe',
    level2: [
      {
        id: 'test-2',
        name: 'Whales',
      },
    ],
  },
  {
    id: 'test-no-countries-no-cities',
    name: 'Antarctica',
  },
];

export const MOCK_DATA_LOCATIONS_ONE_LEVEL = [
  {
    id: '7B35C9BA-9CD9-468A-BBD6-1F6AD4C72EC5',
    name: 'Asia',
  },
  {
    id: 'ED3353E1-32CF-4B97-AE25-2AC0B317A3F7',
    name: 'North America',
  },
  {
    id: '8DE92DCA-F830-4ABC-A3DF-F6295036C82B',
    name: 'Africa',
  },
  {
    id: 'test-1',
    name: 'Europe',
  },
  {
    id: 'test-no-countries-no-cities',
    name: 'Antarctica',
  },
];

// this is the mock data and should be mapped from /admin/v2/master-data in the [data.personas] field
export const MOCK_DATA_PERSONA: IOption[] = [
  { id: '0', name: 'Option 1', value: 'option1' },
  { id: '1', name: 'Persona Test', value: 'persona-1' },
  {
    id: '2',
    name: 'Other Persona (Persona Test2)',
    value: 'persona-2',
  },
  { id: '3', name: 'Option 3', value: 'option3' },
];

// this is the mock data coming from /admin/v2/master-data in the [data.businessProcessHierarchies] field
export const MOCK_DATA_BUSINESS_PROCESS = [
  {
    id: '59673AF1-5D45-4810-8DBD-125EBF5D93C4',
    name: 'Procurement',
    bph2: [
      {
        id: '281C8506-83B6-44DC-BD7A-31B1782B3879',
        name: 'Purchase Planning',
        bph3: [
          {
            id: '1E1B2EC8-6F98-4F66-8F55-567594B6354C',
            name: 'Procurement Budget',
          },
          {
            id: '57DCC8C6-B814-4D4A-9470-7DCDDC54CDC8',
            name: 'Procurement Schedule',
          },
          {
            id: '0F8017F5-F656-4AFF-8E7D-FC6EC42A2FA1',
            name: 'Forecast Demand',
          },
          {
            id: 'something-really-long-shg',
            name: 'An extremely long business process name that spans over more than two lines because it is so long and uses a lot of characters to reach the limit of the ellipsis of what we allow to be displayed in the frontend for testing purposes.',
          },
        ],
      },
    ],
  },
  {
    id: '30381111-D413-4D2B-88D2-4C969E56B29C',
    name: 'Supply Chain',
    bph2: [
      {
        id: '4E4F6964-BD74-4003-AE83-441027D9604B',
        name: 'Supplier Management',
        bph3: [
          {
            id: '39DEED5A-7297-4B5A-B3AA-142369E4335D',
            name: 'Potential Suppliers',
          },
          {
            id: '23151B0A-C074-4F28-99CF-3EAE4A52C58E',
            name: 'Contracts',
          },
          {
            id: 'E4F4206D-022A-45E0-9563-61D50262FA17',
            name: 'Supplier Performance',
          },
        ],
      },
      {
        id: 'something-really-long',
        name: 'An extremely long business area name that spans over more than two lines because it is so long and uses a lot of characters to reach the limit of the ellipsis of what we allow to be displayed in the frontend for testing purposes.',
        bph3: [
          {
            id: 'something-random',
            name: 'Annother random sub-business area',
          },
        ],
      },
    ],
  },
  {
    id: '6AEF24D6-89D2-46A5-87E5-DCA1194E1FDD',
    name: 'HR',
    bph2: [
      {
        id: 'E8A9981D-F5BB-4FC5-B2B6-AFF464FDFA60',
        name: 'Recruitment',
        bph3: [
          {
            id: '2B4C8149-BF17-44D4-8258-2D5A33DF4140',
            name: 'Screen Applicants',
          },
          {
            id: '4203F400-7DDF-4F6A-8D36-61510AE8262F',
            name: 'Requirements',
          },
          {
            id: 'C877338E-A548-4D5E-AB56-F6D3480AC4F3',
            name: 'Job Openings',
          },
        ],
      },
    ],
  },
  {
    id: '23CA3BC8-7009-4078-B2DD-0B0EBA67570F',
    name: 'Finance',
    bph2: [
      {
        id: '27A8F8E3-DFEC-4137-9ABF-B88494AED574',
        name: 'Budgeting',
        bph3: [
          {
            id: '6FE474B1-E694-42A7-84A4-1C5C2BACE2DF',
            name: 'Budget Variances',
          },
          {
            id: '34803344-6112-4976-B813-9263E6AC83C1',
            name: 'Budget',
          },
          {
            id: '40865BA9-53A1-4D83-BBE3-FFD22BDF29B5',
            name: 'Annual Budget',
          },
        ],
      },
    ],
  },
  {
    id: '28DB0573-D361-48E9-B1DB-98CA2A6E5907',
    name: 'Logistics',
    bph2: [
      {
        id: '9774F686-414F-40EE-9F61-D0C94C65099A',
        name: 'Inventory Management',
        bph3: [
          {
            id: '79023847-6036-457D-9894-048720FAB968',
            name: 'Inventory Control Systems',
          },
          {
            id: 'F360BEBE-2133-40BA-9269-10BD15DFF782',
            name: 'Manage Stock Levels',
          },
          {
            id: '228D31F8-259A-41AE-95D5-3DD3BE7CAC82',
            name: 'Inventory Audits',
          },
        ],
      },
    ],
  },
];

// BPH list with two levels
export const mockDataWithTwoLevels = [
  {
    bph2: [
      {
        bph3: null,
        id: 'DBAF19DF-B74E-46A7-812F-00299106B9FC',
        name: 'Budgetingtest',
      },
      {
        bph3: [],
        id: '6A4B8311-D642-41E9-8369-0A905D518899',
        name: 'testfinacelevel1',
      },
      {
        bph3: null,
        id: '27A8F8E3-DFEC-4137-9ABF-B88494AED574',
        name: 'Budgeting',
      },
    ],
    id: '23CA3BC8-7009-4078-B2DD-0B0EBA67570F',
    name: 'Finance',
  },
  {
    bph2: [
      {
        bph3: null,
        id: '281C8506-83B6-44DC-BD7A-31B1782B3879',
        name: 'Purchase Planning',
      },
    ],
    id: '59673AF1-5D45-4810-8DBD-125EBF5D93C4',
    name: 'Procurement',
  },
  {
    bph2: [],
    id: '30381111-D413-4D2B-88D2-4C969E56B29C',
    name: 'Supply Chain',
  },
];

// BPH list with two levels
export const mockDataWithOneLevel = [
  {
    id: '23CA3BC8-7009-4078-B2DD-0B0EBA67570F',
    name: 'Finance',
  },
  {
    bph2: null,
    id: '59673AF1-5D45-4810-8DBD-125EBF5D93C4',
    name: 'Procurement',
  },
  {
    bph2: [],
    id: '30381111-D413-4D2B-88D2-4C969E56B29C',
    name: 'Supply Chain',
  },
];
