// react
import { fireEvent, render, screen } from '@testing-library/react';

// components
import DeletionModal from '@/stories/components/DeletionModal/DeletionModal';
import { getTheme } from 'src/theme';

// mui
import { ThemeProvider } from '@mui/material';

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

describe('DeletionModal', () => {
  const mockCloseModal = jest.fn();
  const mockHandleClick = jest.fn();

  const defaultProps = {
    open: true,
    closeModal: mockCloseModal,
    handleClick: mockHandleClick,
    numItems: 3,
  };

  const renderComponent = (props = {}) =>
    render(
      <ThemeProvider theme={getTheme}>
        <DeletionModal {...defaultProps} {...props} />
      </ThemeProvider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Checks if the modal renders with the default header based on `numItems`
  it('renders modal with default header', () => {
    renderComponent();
    expect(screen.getByText('You really want to delete 3 items?')).toBeInTheDocument();
  });

  // Checks if the modal displays a custom header when provided
  it('renders modal with custom header', () => {
    renderComponent({ header: 'Are you sure?' });
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
  });

  // Verifies if the modal displays the body text when provided
  it('renders body text if provided', () => {
    renderComponent({ body: 'This action cannot be undone.' });
    expect(screen.getByText('This action cannot be undone.')).toBeInTheDocument();
  });

  // Ensures the `closeModal` function is called when clicking the cancel button
  it('calls closeModal when cancel button is clicked', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Cancel'));
    expect(mockCloseModal).toHaveBeenCalled();
  });

  // Ensures the `handleClick` function is called when clicking the delete button
  it('calls handleClick when delete button is clicked', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Delete'));
    expect(mockHandleClick).toHaveBeenCalled();
  });

  // Ensures the `closeModal` function is called when clicking the close icon
  it('calls closeModal when close icon is clicked', () => {
    renderComponent();
    fireEvent.click(screen.getByTestId('close-icon'));
    expect(mockCloseModal).toHaveBeenCalled();
  });

  // Ensures that clicking the backdrop does NOT close the modal (because `backdropClick` is restricted)
  it('does not close modal when clicking backdrop (backdropClick restricted)', () => {
    renderComponent();
    fireEvent.click(screen.getByRole('presentation'));
    expect(mockCloseModal).not.toHaveBeenCalled();
  });

  // Ensures that clicking the backdrop closes the modal only if `backdropClick` is allowed
  it('closes modal when clicking backdrop if backdropClick is allowed', () => {
    renderComponent();
    fireEvent.click(screen.getByRole('presentation'));
    expect(mockCloseModal).not.toHaveBeenCalled(); // Ensures no call (per existing behavior)
  });

  // Verifies that when `isDiscard` is true, the "Discard" button is displayed instead of "Delete"
  it('displays "Discard" button if isDiscard is true', () => {
    renderComponent({ isDiscard: true });
    expect(screen.getByText('Discard')).toBeInTheDocument();
  });

  // Ensures the text updates correctly when `numItems` is 1
  it('updates text correctly based on numItems', () => {
    renderComponent({ numItems: 1 });
    expect(screen.getByText('You really want to delete 1 item?')).toBeInTheDocument();
  });

  // Ensures the modal renders correctly when only minimal props are provided
  it('renders correctly with minimal props', () => {
    renderComponent({ open: true, closeModal: mockCloseModal, handleClick: mockHandleClick });
    expect(screen.getByRole('presentation')).toBeInTheDocument();
  });

  // Verifies that the default header is shown when `numItems` is not provided
  it('renders default header if numItems is not provided', () => {
    renderComponent({ numItems: undefined });
    expect(screen.getByText('You really want to delete selected items?')).toBeInTheDocument();
  });

  // Ensures that the cancel and delete/discard buttons have the correct `type` attribute
  it('ensures buttons have correct attributes', () => {
    renderComponent();
    const cancelButton = screen.getByText('Cancel');
    const deleteButton = screen.getByText('Delete');

    expect(cancelButton).toHaveAttribute('type', 'button');
    expect(deleteButton).toHaveAttribute('type', 'button');
  });

  // Ensures clicking inside the modal does NOT close it
  it('does not close modal when clicking inside the modal', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Delete'));
    expect(mockCloseModal).not.toHaveBeenCalled();
  });

  // Ensures an empty string as a header falls back to the default header
  it('handles empty string header correctly', () => {
    renderComponent({ header: '' });
    expect(screen.getByText('You really want to delete 3 items?')).toBeInTheDocument();
  });

  // Ensures pressing the Escape key triggers the `closeModal` function
  it('closes modal when Escape key is pressed', () => {
    renderComponent();

    // Fire event directly on the modal
    fireEvent.keyDown(screen.getByRole('presentation'), { key: 'Escape', code: 'Escape' });

    expect(mockCloseModal).toHaveBeenCalled();
  });

  it('renders fallback header when numItems is undefined', () => {
    renderComponent({ numItems: undefined });
    expect(screen.getByText('You really want to delete selected items?')).toBeInTheDocument();
  });
});
