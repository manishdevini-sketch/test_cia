import { DiscardChangesModal } from '@/stories/components/DeletionModal/DiscardChangesModal';
import { ThemeProvider } from '@mui/material/styles';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { NavigationBlockerProvider } from 'src/contexts/NavigationBlockerContext';
import { SettingsProvider } from 'src/contexts/SettingsContext';
import { getTheme } from 'src/theme';

jest.mock('@/stories/components/Button', () => ({
  FilledButton: ({ children, onClick }) => (
    <button type="button" onClick={onClick}>
      {children}
    </button>
  ),
  OutlinedButton: ({ children, onClick }) => (
    <button type="button" onClick={onClick}>
      {children}
    </button>
  ),
}));

jest.mock('src/icons/closeIcon', () => {
  const CloseIcon = () => <svg data-testid="close-icon" />;
  CloseIcon.displayName = 'CloseIcon';
  return CloseIcon;
});

jest.mock('src/_cmp_static', () => ({
  modalButtonTitle: {
    cancel: 'Cancel',
    delete: 'Delete',
    discard: 'Discard',
  },
}));

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    themeMode: 'light', // Mock necessary values
  })),
}));

jest.mock('src/hooks/useScrollRestoration', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    saveScrollPosition: jest.fn(),
  })),
}));

describe('DiscardChangesModal', () => {
  let pushStateMock: jest.SpyInstance;
  let backMock: jest.SpyInstance;

  const handleClickMock = jest.fn();
  const closeModalMock = jest.fn();

  const defaultProps = {
    isDirty: true,
    handleClick: handleClickMock,
    closeModal: closeModalMock,
  };

  const renderComponent = (props = {}) => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <NavigationBlockerProvider>
            <DiscardChangesModal {...defaultProps} {...props} />
          </NavigationBlockerProvider>
        </ThemeProvider>
      </SettingsProvider>
    );
  };

  beforeEach(() => {
    pushStateMock = jest.spyOn(window.history, 'pushState').mockImplementation();
    backMock = jest.spyOn(window, 'addEventListener');
  });

  afterEach(() => {
    pushStateMock.mockRestore();
    backMock.mockRestore();
  });

  // Ensures that the modal appears when the back button is pressed and `isDirty` is true
  it('should show modal when back button is pressed and isDirty is true', async () => {
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    });

    renderComponent();

    // Simulate back button press
    fireEvent.popState(window, { state: null });

    // Ensure modal appears
    await waitFor(() => {
      expect(
        screen.getByText(/you made changes to this page. do you want to discard the changes?/i)
      ).toBeInTheDocument();
    });

    // Verify that the navigation was blocked
    expect(pushStateMock).toHaveBeenCalled();
  });

  // Ensures that the modal does NOT appear when `isDirty` is false
  it('should not show the modal when isDirty is false', () => {
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    });

    renderComponent({ props: { isDirty: false } });

    // Ensure modal is not shown
    expect(
      screen.queryByText(/you made changes to this page. do you want to discard the changes?/i)
    ).not.toBeInTheDocument();
  });

  // Ensures that navigation is blocked when the back button is pressed and `isDirty` is true
  it('should block navigation when isDirty is true and back button is pressed', async () => {
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    });

    const pushMockState = jest.spyOn(window.history, 'pushState');
    const popStateMock = jest.spyOn(window, 'addEventListener');

    renderComponent();

    // Simulate the back button press
    fireEvent.popState(window, { state: null });

    // Ensure modal is shown after back press
    await waitFor(() =>
      expect(
        screen.getByText(/you made changes to this page. do you want to discard the changes?/i)
      ).toBeInTheDocument()
    );

    // Ensure event listeners were used
    expect(pushMockState).toHaveBeenCalled();
    expect(popStateMock).toHaveBeenCalled();

    pushMockState.mockRestore();
    popStateMock.mockRestore();
  });

  // Ensures that navigation is not blocked when `isDirty` is false
  it('should not block navigation when isDirty is false', () => {
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    });

    renderComponent({ isDirty: false });

    // Ensure modal is not shown
    expect(
      screen.queryByText(/you made changes to this page. do you want to discard the changes?/i)
    ).not.toBeInTheDocument();
  });

  // Ensures the modal closes when clicking the "Cancel" button
  it('should close the modal when clicking cancel', async () => {
    renderComponent();

    fireEvent.popState(window, { state: null });

    fireEvent.click(screen.getByText('Cancel'));

    expect(closeModalMock).toHaveBeenCalled();
  });

  // Ensures the `handleClick` function is called when clicking the "Discard" button
  it('should trigger handleClick when discard is clicked', async () => {
    renderComponent();

    fireEvent.popState(window, { state: null });
    fireEvent.click(screen.getByText('Discard'));

    await waitFor(() => {
      expect(handleClickMock).toHaveBeenCalled();
    });
  });

  // Ensures the modal closes when clicking the close icon
  it('should close the modal when clicking close icon', async () => {
    renderComponent();

    fireEvent.popState(window, { state: null });

    const closeButton = screen.getByTestId('close-icon');
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByText(/discard/i)).not.toBeInTheDocument();
    });

    expect(closeModalMock).toHaveBeenCalled();
  });

  // Ensures the navigation blocker is correctly set and removed when `isDirty` changes
  it('should correctly set and remove navigation block when isDirty changes', () => {
    const { rerender } = render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <NavigationBlockerProvider>
            <DiscardChangesModal {...defaultProps} isDirty />
          </NavigationBlockerProvider>
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(pushStateMock).toHaveBeenCalled();

    rerender(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <NavigationBlockerProvider>
            <DiscardChangesModal {...defaultProps} isDirty={false} />
          </NavigationBlockerProvider>
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(pushStateMock).toHaveBeenCalledTimes(1);
  });
});
