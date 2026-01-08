// react
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// component
import BulkUploadModal from 'src/stories/components/BulkUpload/BulkUploadModal';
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

jest.mock('src/stories/components/BulkUpload/AdminBulkUploadSelector', () => ({
  AdminBulkUploadSelector: () => <div data-testid="admin-selector" />,
}));
jest.mock('src/stories/components/BulkUpload/BulkUploadSelector', () => ({
  BulkUploadSelector: () => <div data-testid="bulk-selector" />,
}));
jest.mock('src/stories/components/BulkUpload/BulkUploadModalContent', () => ({
  BulkUploadModalContent: () => <div data-testid="bulk-content" />,
}));
jest.mock('src/stories/components/BulkUpload/AdminBulkUploadModalContent', () => ({
  AdminBulkUploadModalContent: () => <div data-testid="admin-content" />,
}));

const mockStore = configureStore([]);

const renderWithProviders = (ui: React.ReactElement, storeData: any) => {
  const store = mockStore(storeData);
  return render(
    <Provider store={store}>
      <ThemeProvider theme={getTheme}>{ui}</ThemeProvider>
    </Provider>
  );
};

export enum TopicsEnum {
  CHANGEIMPACT = 'CHANGEIMPACT',
  STAKEHOLDER = 'STAKEHOLDER',
  COMMUNICATION = 'COMMUNICATION',
}

describe('BulkUploadModal', () => {
  const defaultProps = {
    open: true,
    onClose: jest.fn(),
    state: DropzoneStates.ACCEPTED,
    file: undefined,
    loading: false,
    readAndValidate: jest.fn(),
    uploadCallback: jest.fn(),
    bulkUploadTopic: 'test',
    programs: [],
    projects: [],
    activeTopic: undefined,
    activePage: TopicsEnum.STAKEHOLDER,
  };

  it('renders modal and close button', () => {
    renderWithProviders(<BulkUploadModal {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
    });

    expect(screen.getByRole('presentation')).toBeInTheDocument();
    expect(screen.getByLabelText(/close/i)).toBeInTheDocument();
  });

  it('calls onClose when close icon is clicked', () => {
    renderWithProviders(<BulkUploadModal {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
    });

    fireEvent.click(screen.getByLabelText(/close/i));
    expect(defaultProps.onClose).toHaveBeenCalled();
  });

  it('renders admin selector and content when isAdminBulkUpload is true', () => {
    renderWithProviders(<BulkUploadModal {...defaultProps} />, {
      common: { isAdminBulkUpload: true },
    });

    expect(screen.getByTestId('admin-selector')).toBeInTheDocument();
    expect(screen.getByTestId('admin-content')).toBeInTheDocument();
  });

  it('renders bulk selector and content when isAdminBulkUpload is false', () => {
    renderWithProviders(<BulkUploadModal {...defaultProps} />, {
      common: { isAdminBulkUpload: false },
    });

    expect(screen.getByTestId('bulk-selector')).toBeInTheDocument();
    expect(screen.getByTestId('bulk-content')).toBeInTheDocument();
  });

  it('displays correct message when activeTopic is provided', () => {
    const propsWithTopic = {
      ...defaultProps,
      activeTopic: { value: 'stakeholder', label: 'Stakeholder' },
    };

    renderWithProviders(<BulkUploadModal {...propsWithTopic} />, {
      common: { isAdminBulkUpload: false },
    });

    expect(screen.getByText(/upload your undefined data/i)).toBeInTheDocument();
  });

  it('displays correct message when activeTopic communication is provided', () => {
    const propsWithTopic = {
      ...defaultProps,
      activeTopic: { value: 'COMMUNICATION', label: 'communication' },
    };

    renderWithProviders(<BulkUploadModal {...propsWithTopic} />, {
      common: { isAdminBulkUpload: false },
    });

    expect(screen.getByText(/upload your communication data/i)).toBeInTheDocument();
  });

  it('displays correct message when activeTopic change impact is provided', () => {
    const propsWithTopic = {
      ...defaultProps,
      activeTopic: { value: 'CHANGEIMPACT', label: 'change impact' },
    };

    renderWithProviders(<BulkUploadModal {...propsWithTopic} />, {
      common: { isAdminBulkUpload: false },
    });

    expect(screen.getByText(/upload your change impact data/i)).toBeInTheDocument();
  });

  it('displays correct message when activeTopic stakeholder is provided', () => {
    const propsWithTopic = {
      ...defaultProps,
      activeTopic: { value: 'STAKEHOLDER', label: 'stakeholder' },
    };

    renderWithProviders(<BulkUploadModal {...propsWithTopic} />, {
      common: { isAdminBulkUpload: false },
    });

    expect(screen.getByText(/upload your stakeholder data/i)).toBeInTheDocument();
  });
});
