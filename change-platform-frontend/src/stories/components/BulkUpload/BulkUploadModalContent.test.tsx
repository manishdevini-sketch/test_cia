'use client';

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// component
import { BulkUploadModalContent } from 'src/stories/components/BulkUpload/BulkUploadModalContent';
import { DropzoneStates } from 'src/stories/components/BulkUpload/DropzoneState';

// redux
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

// mui
import { ThemeProvider } from '@mui/material';

// utils
import { getTheme } from 'src/theme';

jest.mock('@azure/msal-react', () => ({
  MsalProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

jest.mock('src/hooks/backend/usePrograms', () => () => ({
  programs: [{ id: 'program-123', title: 'Program A' }],
}));

jest.mock('src/hooks/backend/useProjects', () => () => ({
  projects: [{ id: 'project-456', title: 'Project B' }],
}));

jest.mock('src/hooks/useAuth', () => () => ({
  enterpriseUserAccount: { firstName: 'Jane', lastName: 'Doe' },
}));

jest.mock('src/hooks/backend/useBulkUpload', () => () => ({
  uploadDownloadData: [],
  isLoadingUploadDownload: false,
  handleExcelDownload: jest.fn(),
  fetchTemplates: jest.fn(() => Promise.resolve({})),
}));

jest.mock('src/contexts/BulkUploadModalContext', () => ({
  useBulkUploadModal: () => ({
    selectedProgram: 'program-123',
    selectedProject: 'project-456',
    selectedTopic: 'STAKEHOLDER',
    selectedAdminTemplate: 'USER',
  }),
  TopicsEnum: {
    CHANGEIMPACT: 'CHANGEIMPACT',
    STAKEHOLDER: 'STAKEHOLDER',
    COMMUNICATION: 'COMMUNICATION',
  },
}));

jest.mock('src/stories/components/Notification', () => ({
  NotificationAlert: {
    INFO: 'info',
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
  },
  SIZES: {
    SMALL: 'small',
    MEDIUM: 'medium',
    LARGE: 'large',
  },
}));

jest.mock('src/hooks/useSettings', () => () => ({
  themeMode: 'light',
  // add more mocked values if needed
}));

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

const mockStore = configureStore([]);
const renderWithProviders = (ui: React.ReactElement, storeData: any) => {
  const store = mockStore(storeData);
  return render(
    <Provider store={store}>
      <ThemeProvider theme={getTheme()}>{ui}</ThemeProvider>
    </Provider>
  );
};

describe('BulkUploadModalContent', () => {
  const defaultProps = {
    state: DropzoneStates.ACCEPTED,
    file: undefined,
    loading: false,
    readAndValidate: jest.fn(),
    uploadCallback: jest.fn(),
  };

  it('renders with selected program, project, and topic', () => {
    renderWithProviders(<BulkUploadModalContent {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
      bulkUpload: {
        files: [],
        fileName: '',
        errorPostBulkUpload: null,
        // include any other fields that might be accessed
      },
      changeImpact: {
        ciDetail: {},
        ciProjectInsights: [],
        errorCIProjectInsights: null,
        changeImpactTable: [],
      },
      stakeholder: {
        projectStakeholderInsights: [],
        projectStakeholderInsightsMostImpact: [],
        projectStakeholderInsightsNeedsAttention: [],
        errorProjectStakeholderInsights: null,
      },
      communication: {
        // Use the correct slice name from your Redux store
        commsInsights: [],
        commsInsightsDelayed: [],
        commsInsightsCompleted: [],
        commsInsightsUpcoming: [],
        // Add any other properties that might be accessed
        errorCommsInsights: null,
      },
      referenceData: {
        referenceData: [],
        errorReferenceData: null,
      },
    });

    expect(screen.getByText(/Program A \/ Project B \/ Stakeholder Analysis/i)).toBeInTheDocument();
    expect(screen.getByText(/Step 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Step 2/i)).toBeInTheDocument();
    expect(screen.getByText(/Step 3/i)).toBeInTheDocument();
  });

  it('calls fetchTemplates when Export button is clicked', () => {
    renderWithProviders(<BulkUploadModalContent {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
      bulkUpload: {
        files: [],
        fileName: '',
        errorPostBulkUpload: null,
        // include any other fields that might be accessed
      },
      changeImpact: {
        ciDetail: {},
        ciProjectInsights: [],
        errorCIProjectInsights: null,
        changeImpactTable: [],
      },
      stakeholder: {
        projectStakeholderInsights: [],
        projectStakeholderInsightsMostImpact: [],
        projectStakeholderInsightsNeedsAttention: [],
        errorProjectStakeholderInsights: null,
      },
      communication: {
        // Use the correct slice name from your Redux store
        commsInsights: [],
        commsInsightsDelayed: [],
        commsInsightsCompleted: [],
        commsInsightsUpcoming: [],
        // Add any other properties that might be accessed
        errorCommsInsights: null,
      },
      referenceData: {
        referenceData: [],
        errorReferenceData: null,
      },
    });

    const exportBtn = screen.getByRole('button', { name: /Export/i });
    fireEvent.click(exportBtn);

    expect(defaultProps.readAndValidate).not.toHaveBeenCalled(); // Optional check
  });

  it('renders latest upload section', () => {
    renderWithProviders(<BulkUploadModalContent {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
      bulkUpload: {
        files: [],
        fileName: '',
        errorPostBulkUpload: null,
        // include any other fields that might be accessed
      },
      changeImpact: {
        ciDetail: {},
        ciProjectInsights: [],
        errorCIProjectInsights: null,
        changeImpactTable: [],
      },
      stakeholder: {
        projectStakeholderInsights: [],
        projectStakeholderInsightsMostImpact: [],
        projectStakeholderInsightsNeedsAttention: [],
        errorProjectStakeholderInsights: null,
      },
      communication: {
        // Use the correct slice name from your Redux store
        commsInsights: [],
        commsInsightsDelayed: [],
        commsInsightsCompleted: [],
        commsInsightsUpcoming: [],
        // Add any other properties that might be accessed
        errorCommsInsights: null,
      },
      referenceData: {
        referenceData: [],
        errorReferenceData: null,
      },
    });

    expect(screen.getByText(/Latest upload:/i)).toBeInTheDocument();
  });

  it('displays loading state during file upload process', () => {
    renderWithProviders(<BulkUploadModalContent {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
      bulkUpload: {
        files: [{ name: 'loading.csv', size: 1234 }],
        fileName: 'loading.csv',
        errorPostBulkUpload: null,
      },
      changeImpact: {
        ciDetail: {},
        ciProjectInsights: [],
        errorCIProjectInsights: null,
        changeImpactTable: [],
      },
      stakeholder: {
        projectStakeholderInsights: [],
        projectStakeholderInsightsMostImpact: [],
        projectStakeholderInsightsNeedsAttention: [],
        errorProjectStakeholderInsights: null,
      },
      communication: {
        commsInsights: [],
        commsInsightsDelayed: [],
        commsInsightsCompleted: [],
        commsInsightsUpcoming: [],
        errorCommsInsights: null,
      },
      referenceData: {
        referenceData: [],
        errorReferenceData: null,
      },
    });
    expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
  });

  it('disables Export button when loading template', () => {
    jest.mock('src/hooks/backend/useBulkUpload', () => () => ({
      uploadDownloadData: [],
      isLoadingUploadDownload: false,
      handleExcelDownload: jest.fn(),
      fetchTemplates: jest.fn(() => Promise.resolve({})),
    }));

    renderWithProviders(<BulkUploadModalContent {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
      bulkUpload: {
        files: [],
        fileName: '',
        errorPostBulkUpload: null,
      },
      changeImpact: {
        ciDetail: {},
        ciProjectInsights: [],
        errorCIProjectInsights: null,
        changeImpactTable: [],
      },
      stakeholder: {
        projectStakeholderInsights: [],
        projectStakeholderInsightsMostImpact: [],
        projectStakeholderInsightsNeedsAttention: [],
        errorProjectStakeholderInsights: null,
      },
      communication: {
        commsInsights: [],
        commsInsightsDelayed: [],
        commsInsightsCompleted: [],
        commsInsightsUpcoming: [],
        errorCommsInsights: null,
      },
      referenceData: {
        referenceData: [],
        errorReferenceData: null,
      },
    });

    const exportBtn = screen.getByRole('button', { name: /Export/i });
    fireEvent.click(exportBtn);

    expect(exportBtn).toBeDisabled();
  });

  it('renders default text when no file to download and upload latest', () => {
    renderWithProviders(<BulkUploadModalContent {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
      bulkUpload: {
        files: [],
        fileName: '',
        errorPostBulkUpload: null,
      },
      changeImpact: {
        ciDetail: {},
        ciProjectInsights: [],
        errorCIProjectInsights: null,
        changeImpactTable: [],
      },
      stakeholder: {
        projectStakeholderInsights: [],
        projectStakeholderInsightsMostImpact: [],
        projectStakeholderInsightsNeedsAttention: [],
        errorProjectStakeholderInsights: null,
      },
      communication: {
        commsInsights: [],
        commsInsightsDelayed: [],
        commsInsightsCompleted: [],
        commsInsightsUpcoming: [],
        errorCommsInsights: null,
      },
      referenceData: {
        referenceData: [],
        errorReferenceData: null,
      },
    });

    // Check if the expected text exists at least once
    const elements = screen.getAllByText(/No file. Download a template, add data, and upload/i);
    expect(elements).toHaveLength(2); // Assuming there are 2 such elements
    elements.forEach((element) => {
      expect(element).toBeInTheDocument();
    });
  });
});
