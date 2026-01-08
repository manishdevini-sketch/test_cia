import React from 'react';
import { render, screen } from '@testing-library/react';
import DetailsRowItemScrollable, { IRowItemDetail } from './DetailsRowItemScrollable';
import '@testing-library/jest-dom';

import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';
import { ThemeProvider, createTheme } from '@mui/material/styles';

(useSettings as jest.Mock).mockReturnValue(initialState);
jest.mock('@azure/msal-react', () => ({
  MsalProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
const mockTheme = getTheme();

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(),
}));

// Mock the child components
jest.mock('@/stories/components/DetailsRowItemScrollable/RowItemLabel', () => {
  return jest.fn(({ label, count }) => (
    <div data-testid="row-item-label">{`${label} (${count})`}</div>
  ));
});

jest.mock('@/stories/components/DetailsRowItemScrollable/RowItemDetail', () => {
  return jest.fn(({ item, columnSx }) => (
    <div data-testid="row-item-detail" style={columnSx}>
      {JSON.stringify(item)}
    </div>
  ));
});

jest.mock('@/stories/components/SingleFilterDropdown/ScrollableBox', () => {
  return jest.fn(({ children, sx }) => (
    <div data-testid="scrollable-box" style={sx}>
      {children}
    </div>
  ));
});

jest.mock('src/icons/emptyPlaceholderIcon', () => () => (
  <svg data-testid="empty-placeholder-icon" />
));

describe('DetailsRowItemScrollable', () => {
  const label = 'Test Label';

  const items: IRowItemDetail[][] = [
    [{ label: 'Item 1', pill: null }],
    [{ label: 'Item 2', pill: null }],
  ];

  it('renders correctly with empty items and not loading - shows EmptyPlaceholderIcon', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <DetailsRowItemScrollable label={label} items={[]} isLoading={false} />{' '}
      </ThemeProvider>
    );
    expect(screen.getByTestId('row-item-label')).toHaveTextContent('Test Label (0)');
    expect(screen.getByTestId('empty-placeholder-icon')).toBeInTheDocument();
    expect(screen.queryByTestId('scrollable-box')).toBeNull();
  });

  it('renders correctly with isLoading true - shows EmptyPlaceholderIcon regardless of items', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <DetailsRowItemScrollable label={label} items={items} isLoading />
      </ThemeProvider>
    );
    expect(screen.getByTestId('row-item-label')).toHaveTextContent('Test Label (2)');
    expect(screen.getByTestId('empty-placeholder-icon')).toBeInTheDocument();
    expect(screen.queryByTestId('scrollable-box')).toBeNull();
  });

  it('renders correctly with items and isLoading false - shows ScrollableBox and RowItemDetail components', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <DetailsRowItemScrollable label={label} items={items} isLoading={false} />
      </ThemeProvider>
    );
    expect(screen.getByTestId('row-item-label')).toHaveTextContent('Test Label (2)');
    expect(screen.getByTestId('scrollable-box')).toBeInTheDocument();
    const detailItems = screen.getAllByTestId('row-item-detail');
    expect(detailItems.length).toBe(2);
    expect(detailItems[0]).toHaveTextContent(JSON.stringify(items[0]));
    expect(detailItems[1]).toHaveTextContent(JSON.stringify(items[1]));
  });

  it('sets itemForShg to true when items length is greater than 0, triggering ScrollableBox render', () => {
    const { rerender } = render(
      <ThemeProvider theme={mockTheme}>
        <DetailsRowItemScrollable label={label} items={[]} isLoading={false} />
      </ThemeProvider>
    );
    expect(screen.queryByTestId('scrollable-box')).toBeNull();
    expect(screen.getByTestId('empty-placeholder-icon')).toBeInTheDocument();

    rerender(
      <ThemeProvider theme={mockTheme}>
        <DetailsRowItemScrollable label={label} items={items} isLoading={false} />
      </ThemeProvider>
    );
    expect(screen.getByTestId('scrollable-box')).toBeInTheDocument();
    expect(screen.queryByTestId('empty-placeholder-icon')).toBeNull();
  });

  it('applies custom sx and sxItemLabelBoxProps styles', () => {
    const sx = { backgroundColor: 'red' };
    const sxItemLabelBoxProps = { padding: '20px' };

    render(
      <ThemeProvider theme={mockTheme}>
        <DetailsRowItemScrollable
          label={label}
          items={items}
          isLoading={false}
          sx={sx}
          sxItemLabelBoxProps={sxItemLabelBoxProps}
        />
      </ThemeProvider>
    );

    const labelDiv = screen.getByTestId('row-item-label').parentElement;
    expect(labelDiv).toHaveStyle('padding: 20px'); // sxItemLabelBoxProps should apply here
  });

  it('applies alternate background colors on RowItemDetail based on index', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <DetailsRowItemScrollable label={label} items={items} isLoading={false} />
      </ThemeProvider>
    );
    const detailItems = screen.getAllByTestId('row-item-detail');

    expect(detailItems[0].style.backgroundColor).toBeTruthy();
    expect(detailItems[1].style.backgroundColor).toBeTruthy();

    expect(detailItems[0].style.backgroundColor).not.toEqual(detailItems[1].style.backgroundColor);
  });

  it('handles items prop being undefined (default to empty array)', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <DetailsRowItemScrollable label={label} items={undefined} isLoading={false} />
      </ThemeProvider>
    );
    expect(screen.getByTestId('row-item-label')).toHaveTextContent('Test Label (0)');
    expect(screen.getByTestId('empty-placeholder-icon')).toBeInTheDocument();
  });
});
