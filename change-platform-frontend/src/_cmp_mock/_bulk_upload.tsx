import { UploadStatus } from 'src/@types/upload';

export const bulkUploadHeading = {
  title: 'Bulk Upload - Change Impacts',
  subTitle: ``,
};

export const bulkUploadMethods = {
  title: 'Recommended Actions',
  subTitle:
    'Check out what others have done to improve the outcomes, pace, and efficiency of their change projects.',
  cards: [
    {
      id: 'bulk-upload-1',
      title: 'Download Template',
      description: (
        <>
          Get our latest Change Impact template, updated on <strong>May 30, 2023</strong>.
        </>
      ),
      icon: '/assets/icons/bulk-upload/download-icon.svg',
      link: 'www.accenture.com',
      actionButtonTitle: 'Download template',
    },
    {
      id: 'bulk-upload-2',
      title: 'Fill the data',
      description:
        'Fill the data using downloaded template in defined format by following given instructions. Click on validate button in Excel to validate your data and export as CSV file.',
      icon: '/assets/icons/bulk-upload/document-icon.svg',
      link: '',
      actionButtonTitle: '',
    },
    {
      id: 'bulk-upload-3',
      title: 'Upload the CSV file',
      description:
        'Click on the below box to select or drag on drop the file on below box with data in CSV format and click on upload',
      icon: '/assets/icons/bulk-upload/upload-icon.svg',
      link: '',
      actionButtonTitle: '',
    },
  ],
};

export const previousUploadsHeading = {
  title: 'Previous Uploads',
  subTitle: ``,
};

export const previousUploadsContents = [
  {
    type: 'change-impact',
    data: [
      {
        id: '001',
        fileName: 'ChangeImpact-Epsilon-22-05-2023.csv',
        uploadedOn: '22.05.2023 17:03',
        uploadedBy: 'Carol Smith',
        recordsCount: '246 records uploaded',
        status: UploadStatus.Failed,
      },
      {
        id: '002',
        fileName: 'ChangeImpact-Epsilon-19-03-2023.csv',
        uploadedOn: '19.03.2023 15:15',
        uploadedBy: 'Charlotte Montgomery',
        recordsCount: '219 records uploaded',
        status: UploadStatus.Success,
      },
      {
        id: '003',
        fileName: 'ChangeImpact-Epsilon-18-02-2023.csv',
        uploadedOn: '18.02.2023 14:02',
        uploadedBy: 'Ralph Edwards',
        recordsCount: '254 records uploaded',
        status: UploadStatus.Success,
      },
      {
        id: '004',
        fileName: 'ChangeImpact-Epsilon-10-01-2023.csv',
        uploadedOn: '10.01.2023 10:12',
        uploadedBy: 'Isabella Richardson',
        recordsCount: '220 records uploaded',
        status: UploadStatus.Success,
      },
      {
        id: '005',
        fileName: 'ChangeImpact-Epsilon-16-12-2022.csv',
        uploadedOn: '16.12.2022 16:12',
        uploadedBy: 'Rutuja Mamdevrao Shinde',
        recordsCount: '209 records uploaded',
        status: UploadStatus.Success,
      },
    ],
  },
];
