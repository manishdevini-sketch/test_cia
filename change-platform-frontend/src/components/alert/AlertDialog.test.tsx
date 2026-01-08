import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AlertDialog from './AlertDialog';

describe('AlertDialog', () => {
  const defaultProps = {
    open: true,
    onClose: jest.fn(),
    onSecondaryButtonClick: jest.fn(),
    primaryText: 'Delete Item',
    secondaryText: 'Are you sure you want to delete this item?',
    PrimaryButton: 'Confirm',
    SecondaryButton: 'Cancel',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the dialog with provided texts and buttons', () => {
    render(<AlertDialog {...defaultProps} />);

    expect(screen.getByText('Delete Item')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to delete this item?')).toBeInTheDocument();
    expect(screen.getByText('Confirm')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('calls onClose when primary button is clicked', () => {
    render(<AlertDialog {...defaultProps} />);
    fireEvent.click(screen.getByText('Confirm'));
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onSecondaryButtonClick when secondary button is clicked', () => {
    render(<AlertDialog {...defaultProps} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(defaultProps.onSecondaryButtonClick).toHaveBeenCalledTimes(1);
  });

  it('does not render secondary button if SecondaryButton prop is not provided', () => {
    const { queryByText } = render(<AlertDialog {...defaultProps} SecondaryButton={undefined} />);
    expect(queryByText('Cancel')).not.toBeInTheDocument();
  });
});
