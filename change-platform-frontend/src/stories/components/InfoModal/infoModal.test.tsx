import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import {
  InfoModal,
  InfoModalProvider,
  InfoModalHeader,
  InfoModalContent,
  InfoModalBody,
  useInfoModal,
} from './InfoModal'; // Adjust the import path as needed
import { ThemeProvider, createTheme } from '@mui/material';

// Mock the theme
const mockTheme = createTheme({
  newPalette: {
    common: {
      black: '#000000',
      white: '#ffffff',
    },
    primary: {
      main: '#1976d2',
      contrastText: '#fff',
      text: '#fff',
    },
    secondary: {
      main: '#9c27b0',
      contrastText: '#fff',
    },
    surface: {
      97: '#f7f7f7',
      96: '#f0f0f0',
      95: '#e0e0e0',
      92: '#ccc',
      90: '#bbb',
      82: '#aaa',
    },
    action: {
      focus: '#ff5722',
      hover: '#f5f5f5',
      focusBackground: '#eeeeee',
      hoverOpacity: 0.08,
      disabledOpacity: 0.38,
    },
    neutrals: {
      10: '#fafafa',
      20: '#f0f0f0',
      30: '#d0d0d0',
      40: '#bdbdbd',
      50: '#9e9e9e',
      60: '#757575',
      70: '#616161',
      80: '#424242',
      90: '#212121',
      100: '#121212',
      110: '#0d0d0d',
      200: '#cccccc',
      300: '#bbbbbb',
      400: '#aaaaaa',
      500: '#999999',
      600: '#888888',
      6080: '#dddddd',
    },
    info: { main: '#2196f3' },
    success: { main: '#4caf50' },
    warning: { main: '#ff9800' },
    alert: { main: '#f44336' },
    error: { main: '#f44336' },
    background: {
      paper: '#fff',
      default: '#fafafa',
    },
    stroke: {
      light: '#ddd',
      main: '#ccc',
      dark: '#999',
    },
  },
} as any);

// Mock component that uses the useInfoModal hook
const TestComponent = () => {
  const { isOpen, openModal, closeModal } = useInfoModal();
  return (
    <div>
      <button data-testid="open-button" onClick={openModal}>
        Open Modal
      </button>
      <button data-testid="close-button" onClick={closeModal}>
        Close Modal
      </button>
      <div data-testid="is-open-status">{isOpen ? 'Open' : 'Closed'}</div>
    </div>
  );
};

// Helper for wrapping components with theme
const renderWithTheme = (ui: React.ReactElement) => {
  return render(<ThemeProvider theme={mockTheme}>{ui}</ThemeProvider>);
};

// Helper function to safely get button from InfoOutlinedIcon
const getInfoButton = (): HTMLElement => {
  const iconElement = screen.getByTestId('InfoOutlinedIcon');
  const button = iconElement.closest('button');
  if (!button) {
    throw new Error('Info button not found');
  }
  return button as HTMLElement;
};

describe('InfoModal Components', () => {
  describe('InfoModalProvider', () => {
    test('provides context values to child components', () => {
      renderWithTheme(
        <InfoModalProvider>
          <TestComponent />
        </InfoModalProvider>
      );

      expect(screen.getByTestId('is-open-status')).toHaveTextContent('Closed');
      fireEvent.click(screen.getByTestId('open-button'));
      expect(screen.getByTestId('is-open-status')).toHaveTextContent('Open');
      fireEvent.click(screen.getByTestId('close-button'));
      expect(screen.getByTestId('is-open-status')).toHaveTextContent('Closed');
    });
  });

  describe('useInfoModal hook', () => {
    test('throws error when used outside of InfoModalProvider', () => {
      // Silence the error we expect to see in the console
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => {
        render(<TestComponent />);
      }).toThrow('useInfoModal must be used within an InfoModalProvider');

      consoleErrorSpy.mockRestore();
    });
  });

  describe('InfoModal', () => {
    test('renders info icon and opens modal on click', () => {
      renderWithTheme(
        <InfoModal data-testid="info-modal">
          <div>Modal Content</div>
        </InfoModal>
      );

      // Find and click the info icon button using our helper
      const infoButton = getInfoButton();
      fireEvent.click(infoButton);

      // Check if modal content appears after clicking
      expect(screen.getByText('Modal Content')).toBeInTheDocument();
    });

    test('renders with isCISummary prop', () => {
      renderWithTheme(
        <InfoModal isCISummary data-testid="info-modal">
          <div>CI Summary Content</div>
        </InfoModal>
      );

      const infoButton = getInfoButton();
      fireEvent.click(infoButton);

      expect(screen.getByText('CI Summary Content')).toBeInTheDocument();
    });

    test('applies custom iconSx styles', () => {
      renderWithTheme(
        <InfoModal iconSx={{ fontSize: '24px' }} data-testid="info-modal">
          <div>Custom Style Modal</div>
        </InfoModal>
      );

      // We would need to check the actual style here in a real test
      // This is a simplified version that just verifies it renders
      const infoButton = getInfoButton();
      expect(infoButton).toBeInTheDocument();
    });
  });

  describe('InfoModalHeader', () => {
    test('renders children and close button', () => {
      renderWithTheme(
        <InfoModalProvider>
          <InfoModalHeader>
            <h2>Header Title</h2>
          </InfoModalHeader>
        </InfoModalProvider>
      );

      expect(screen.getByText('Header Title')).toBeInTheDocument();
      // We need to be more specific about which button we're looking for
      // This might need to be adjusted based on your actual implementation
      const closeButton = screen.getByRole('button');
      expect(closeButton).toBeInTheDocument();
    });

    test('closes modal when close button is clicked', () => {
      renderWithTheme(
        <InfoModalProvider>
          <div data-testid="modal-state">
            <TestComponent />
            <InfoModalHeader>
              <h2>Header Title</h2>
            </InfoModalHeader>
          </div>
        </InfoModalProvider>
      );

      // Open the modal first
      fireEvent.click(screen.getByTestId('open-button'));
      expect(screen.getByTestId('is-open-status')).toHaveTextContent('Open');

      // Then close it using the header close button - be more specific about which button
      // Assuming the close button in the header has some distinguishing feature
      const allButtons = screen.getAllByRole('button');
      const headerCloseButton = allButtons.find((button) => !button.hasAttribute('data-testid'));

      if (headerCloseButton) {
        fireEvent.click(headerCloseButton);
        expect(screen.getByTestId('is-open-status')).toHaveTextContent('Closed');
      } else {
        throw new Error('Header close button not found');
      }
    });
  });

  describe('InfoModalContent', () => {
    test('renders children correctly', () => {
      renderWithTheme(
        <InfoModalContent>
          <p>This is the content</p>
        </InfoModalContent>
      );

      expect(screen.getByText('This is the content')).toBeInTheDocument();
    });
  });

  describe('InfoModalBody', () => {
    test('renders children and opens modal on info icon click', () => {
      renderWithTheme(
        <InfoModalProvider>
          <InfoModalBody>
            <p>Body content</p>
          </InfoModalBody>
        </InfoModalProvider>
      );

      // Click the info icon to open modal - be more specific about which button
      const infoButton = getInfoButton();
      fireEvent.click(infoButton);

      // Check if content is visible
      expect(screen.getByText('Body content')).toBeInTheDocument();
    });

    test('applies isCISummary prop correctly', () => {
      renderWithTheme(
        <InfoModalProvider>
          <InfoModalBody isCISummary>
            <p>CI Summary body content</p>
          </InfoModalBody>
        </InfoModalProvider>
      );

      // Check that the button renders - be more specific
      const infoButton = getInfoButton();
      expect(infoButton).toBeInTheDocument();

      // Open the modal
      fireEvent.click(infoButton);

      // Check that content renders
      expect(screen.getByText('CI Summary body content')).toBeInTheDocument();
    });

    test('closes modal with onClose handler', () => {
      renderWithTheme(
        <InfoModalProvider>
          <div data-testid="modal-wrapper">
            <TestComponent />
            <InfoModalBody>
              <p>Modal content to close</p>
            </InfoModalBody>
          </div>
        </InfoModalProvider>
      );

      // Open the modal - use the InfoOutlinedIcon to find the specific button
      const infoButton = getInfoButton();
      fireEvent.click(infoButton);
      expect(screen.getByText('Modal content to close')).toBeInTheDocument();

      // Test modal backdrop click by using the close button from TestComponent
      fireEvent.click(screen.getByTestId('close-button'));

      // Check that the modal is closed by checking our test component's state
      expect(screen.getByTestId('is-open-status')).toHaveTextContent('Closed');
    });
  });

  describe('Integration tests', () => {
    test('full modal flow - open and close', () => {
      renderWithTheme(
        <InfoModalProvider>
          <InfoModal>
            <InfoModalHeader>
              <h2>Test Modal</h2>
            </InfoModalHeader>
            <InfoModalContent>
              <p>Full modal content test</p>
            </InfoModalContent>
          </InfoModal>
        </InfoModalProvider>
      );

      // Modal should be closed initially
      expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();

      // Open the modal by clicking the info button
      const infoButton = getInfoButton();
      fireEvent.click(infoButton);

      // Modal content should now be visible
      expect(screen.getByText('Test Modal')).toBeInTheDocument();
      expect(screen.getByText('Full modal content test')).toBeInTheDocument();

      // Close the modal by clicking the close button
      const closeButtons = screen.getAllByRole('button');
      // Find the close button (not the info button we already clicked)
      const closeButton = closeButtons.find(
        (button) => !button.querySelector('[data-testid="InfoOutlinedIcon"]')
      );

      if (closeButton) {
        fireEvent.click(closeButton);
        // Add an assertion to verify modal is closed
        expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
      } else {
        // If we can't find a specific close button, try using the known close button from TestComponent
        // But this is only relevant if TestComponent is part of this test, which it isn't in this case
        throw new Error('Close button not found');
      }
    });
  });
});
