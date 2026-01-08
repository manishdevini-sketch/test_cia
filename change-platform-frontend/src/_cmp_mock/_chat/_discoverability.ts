export interface DiscoverabilityInterface {
  top5Projects?: { id: string; name: string; programId: string; programName: string }[];
  projects?: { id: string; name: string; programId: string; programName: string }[];
  top5Programs?: { id: string; name: string }[];
  programs?: { id: string; name: string }[];
}

export const mockProgramProjects = {
  top5Projects: [
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'Digital Assistence HCM1',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 1',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'Digital Assistence HCM2',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 1',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'Digital Assistence HCM3',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 1',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'Digital Assistence HCM4',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 1',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'Digital Assistence HCM5',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 1',
    },
  ],
  projects: [
    {
      id: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      name: 'phase issue test 1',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 1',
    },
    {
      id: '302D6D54-51A8-4BF3-9947-AC3E70260D0E',
      name: 'program by nidhi',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 1',
    },
    {
      id: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      name: 'phase issue test 1',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 2',
    },
    {
      id: '302D6D54-51A8-4BF3-9947-AC3E70260D0E',
      name: 'project by nidhi',
      programId: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      programName: 'phase issue program test 2',
    },
  ],
};

export const mockPrograms = {
  top5Programs: [
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'SAP S/4 Implementation1',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'SAP S/4 Implementation2',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'SAP S/4 Implementation3',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'SAP S/4 Implementation4',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'SAP S/4 Implementation5',
    },
  ],
  programs: [
    {
      id: '1127DDDD-636C-41EB-8662-E1D1B0B73047',
      name: 'phase issue test 1',
    },
    {
      id: '302D6D54-51A8-4BF3-9947-AC3E70260D0E',
      name: 'program by nidhi',
    },
    {
      id: '322FE5AD-1420-4D97-A1D2-89EFB793DB68',
      name: 'New location feature',
    },
    {
      id: '45A4A2B3-5764-4ECE-9AF1-8AD8965D2FC4',
      name: 'Stage bug 26336 prog 3',
    },
    {
      id: '653C9FFA-1F04-4CA5-9964-7431562E747E',
      name: 'APS_26336_5',
    },
    {
      id: '7F2629A0-D895-4436-8421-17B1A9526F46',
      name: 'aps-dev-test-program',
    },
    {
      id: '881691C2-32A4-4FE3-BADF-2DC3957DD4B7',
      name: 'sprint 1.4 user prior graph',
    },
    {
      id: '8DD93E6C-F1B0-4681-BA5E-110C2ABFC7B6',
      name: 'aps1',
    },
    {
      id: '985C6184-C0BC-4A20-8D61-8AA57CC407D0',
      name: 'Stage Bug 26336',
    },
    {
      id: 'A36CE81D-2906-4D91-B068-32C6C114DC64',
      name: 'SAP S/4 Implementation',
    },
    {
      id: 'B7D087EC-CA21-47CA-AB9C-67B9D80DC04C',
      name: 'APS_26336',
    },
    {
      id: 'B86E80B4-55EE-43CF-97A2-9A0310132760',
      name: 'Stage prog bug 26336 ',
    },
    {
      id: 'F1D62C47-D69B-4CE8-B04A-7D5D907CAE59',
      name: 'APS_26336_2',
    },
  ],
};
