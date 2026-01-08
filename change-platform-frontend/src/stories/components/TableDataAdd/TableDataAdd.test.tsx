import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import TableDataAdd, { TableDataAddProps } from 'src/stories/components/TableDataAdd/TableDataAdd';
import { ThemeProvider } from '@mui/material';
import { getTheme } from 'src/theme';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

const mockProps: TableDataAddProps = {
  noDataText: 'No data available',
  buttonText: 'Add location',
  items: [
    { id: 'item-1', text: 'Item 1', subtext: 'Subtext 1' },
    { id: 'item-2', text: 'Item 2', subtext: 'Subtext 2' },
  ],
  isDisabled: false,
  onButtonClick: jest.fn(),
  handleRemoveItem: jest.fn(),
  handleRemoveMultipleItems: jest.fn(),
  showCheckbox: true,
  alertText: 'This is a warning message',
};

describe('TableDataAdd Component', () => {
  it('renders correctly with required props', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} />
      </ThemeProvider>
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('renders no data text when items are empty', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} items={[]} />
      </ThemeProvider>
    );
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('should not render no data text when items are not empty', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} />
      </ThemeProvider>
    );
    const alertText = screen.queryByText('No data available');
    expect(alertText).not.toBeInTheDocument();
  });

  it('should render WarningMessage when conditions are not met', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd
          {...mockProps}
          isAlertShown
          getDeleteLocationId="item-1"
          uniqueLocationIdsToDelete={[]}
        />
      </ThemeProvider>
    );
    const alertText = screen.queryByText('This is a warning message');
    expect(alertText).toBeInTheDocument();
  });

  it('should not render WarningMessage', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} uniqueLocationIdsToDelete={[]} />
      </ThemeProvider>
    );
    const alertText = screen.queryByText('This is a warning message');
    expect(alertText).not.toBeInTheDocument();
  });

  it('should render noticeText and number of items added', () => {
    const noticeText = `${mockProps.items.length} locations added`;
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} type="location" />
      </ThemeProvider>
    );
    expect(screen.getByText(noticeText)).toBeInTheDocument();
  });

  it('should call onButtonClick when button is clicked', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} />
      </ThemeProvider>
    );
    const button = screen.getByText('Add location');
    fireEvent.click(button);
    expect(mockProps.onButtonClick).toHaveBeenCalled();
  });

  it('should disable button when isDisabled is true', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} isDisabled />
      </ThemeProvider>
    );
    const button = screen.getByText('Add location');
    expect(button).toBeDisabled();
  });

  it('should not display select all checkbox when showCheckbox is false', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} showCheckbox={false} />
      </ThemeProvider>
    );
    const selectAllCheckbox = screen.queryByText('Select all');
    expect(selectAllCheckbox).not.toBeInTheDocument();
  });

  it('should call handleRemoveItem when delete icon is clicked', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} />
      </ThemeProvider>
    );
    const deleteIcon = screen.getByLabelText(`delete-item-${mockProps.items[0].id}`);
    fireEvent.click(deleteIcon);
    expect(mockProps.handleRemoveItem).toHaveBeenCalledWith(mockProps.items[0]);
  });

  it('should disable select all checkbox when items are empty', () => {
    render(
      <ThemeProvider theme={getTheme}>
        <TableDataAdd {...mockProps} items={[]} />
      </ThemeProvider>
    );
    const selectAllCheckbox = screen.getByLabelText('Select All');
    expect(selectAllCheckbox).toHaveAttribute('aria-disabled', 'true');
  });
});
