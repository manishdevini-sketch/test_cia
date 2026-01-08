import React from 'react';
import { render, screen } from '@testing-library/react';
import { HeaderMenu, IHeaderMenuProps } from 'src/stories/components/HeaderMenu/HeaderMenu';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { ThemeProvider, createTheme } from '@mui/material';
import '@testing-library/jest-dom';

// Mock dependencies
jest.mock('src/hooks/useContactSupport', () => () => ({
  handleEmailClick: jest.fn(),
}));

jest.mock('src/hooks/backend/useVersionInfo', () => () => ({
  response: { version: '1.0.0', releaseDate: '2025-03-28' },
}));

jest.mock('src/hooks/backend/useDownloadFile', () => () => ({
  triggerDownload: jest.fn(),
}));

jest.mock('src/hooks/backend/useSubmitFeedback', () => () => ({
  submitFeedback: jest.fn(),
}));

jest.mock('src/hooks/backend/useGetFeedback', () => () => ({
  getFeedbackData: jest.fn(() => Promise.resolve([])),
}));

jest.mock('src/hooks/backend/useUpdateClientLogo', () => () => ({
  fetchLogo: jest.fn(),
}));

jest.mock('src/hooks/useAuth', () => () => ({
  clientInfo: { logo: 'mock-logo-url' },
}));

jest.mock('src/icons/closeIcon', () => {
  const MockCloseIcon = () => <svg data-testid="close-icon" />;
  MockCloseIcon.displayName = 'MockCloseIcon';
  return MockCloseIcon;
});

const mockStore = configureStore([]);

const mockTheme = createTheme({
  newTypography: {
    label: {
      semibold: {
        m: { fontSize: '16px' },
        s: { fontSize: '16px' },
      },
      medium: {
        m: { fontSize: '14px' },
        xl: { fontSize: '14px' },
        l: { fontSize: '14px' },
        s: { fontSize: '14px' },
      },
    },
  },
  newPalette: {
    common: {
      black: '#000000',
      white: '#FFFFFF',
    },
    primary: {
      contrastText: '#FFFFFF',
      main: '#1976D2',
      text: '#000000',
    },
    secondary: {
      contrastText: '#FFFFFF',
      main: '#9C27B0',
    },
    surface: {
      97: '#F5F5F5',
      96: '#EEEEEE',
      95: '#E0E0E0',
      92: '#BDBDBD',
      90: '#9E9E9E',
      82: '#757575',
    },
    stroke: {
      28: '',
      60: '',
      70: '',
      90: '',
      40: '',
    },
    neutrals: {
      30: '#000000',
      10: '',
      20: '',
      40: '',
      50: '',
      60: '',
      70: '',
      80: '',
      90: '',
      95: '',
      608: '',
      6012: '',
      6016: '',
      6024: '',
      6032: '',
      6048: '',
      6056: '',
      6080: '',
    },
    texts: {
      20: '#F5F5F5',
    },
    accessible: {
      green: '#4CAF50',
      yellow: '#FFEB3B',
      orange: '#FF9800',
      red: '#F44336',
    },
    icon: {
      green: '#4CAF50',
      yellow: '#FFEB3B',
      orange: '#FF9800',
      red: '#F44336',
    },
    chip: {
      green: '#4CAF50',
      yellow: '#FFEB3B',
      orange: '#FF9800',
      red: '#F44336',
    },
  },
});

describe('HeaderMenu Component', () => {
  const defaultProps: IHeaderMenuProps = {
    logout: jest.fn(),
    displayName: 'John Doe',
    avatarLink: '',
    avatarInitial: 'JD',
    workspaceText: 'Workspace',
    handleDrawerClose: jest.fn(),
    handleAdminBulkUploadOpen: jest.fn(),
  };

  const renderComponent = (props = defaultProps) => {
    const store = mockStore({
      common: { logoUrl: null },
    });

    return render(
      <Provider store={store}>
        <ThemeProvider theme={mockTheme}>
          <HeaderMenu {...props} />
        </ThemeProvider>
      </Provider>
    );
  };

  it('renders the component with default props', () => {
    renderComponent();

    // Check if the welcome message is displayed
    expect(screen.getByText('Welcome,')).toBeInTheDocument();

    // Check if the display name is rendered
    expect(screen.getByText('John Doe')).toBeInTheDocument();

    // Check if the workspace text is displayed
    expect(screen.getByText('Workspace')).toBeInTheDocument();

    // Check if the avatar is rendered
    expect(screen.getByText('JD')).toBeInTheDocument();
  });
});
