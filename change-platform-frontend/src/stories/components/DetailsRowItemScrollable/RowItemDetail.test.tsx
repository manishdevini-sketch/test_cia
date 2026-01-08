import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import RowItemDetail from './RowItemDetail';
import EmptyPlaceholderIcon from 'src/icons/emptyPlaceholderIcon';
import { Pill } from '@/stories/components/Display';
import { ThemeProvider } from '@mui/material';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';
import { IRowItemDetail } from '@/stories/components/DetailsRowItemScrollable/DetailsRowItemScrollable';

(useSettings as jest.Mock).mockReturnValue(initialState);
jest.mock('@azure/msal-react', () => ({
  MsalProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
const mockTheme = getTheme();

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('src/icons/emptyPlaceholderIcon', () => () => (
  <div data-testid="empty-placeholder-icon" />
));
jest.mock('@/stories/components/Display', () => ({
  Pill: ({ label }: { label: string }) => <div data-testid="pill">{label}</div>,
}));

describe('RowItemDetail', () => {
  const mockItem: IRowItemDetail[] = [
    {
      label: 'Label 1',
      pill: { label: ['Pill 1', 'Pill 2'], pillColor: 'red', textColor: 'white' },
    },
    {
      label: 'Label 2',
      pill: null,
    },
    {
      label: 'Label 3',
      pill: { label: 'Not an array', pillColor: 'blue', textColor: 'yellow' },
    },
  ];

  it('renders EmptyPlaceholderIcon when pill is null', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ThemeProvider theme={mockTheme}>
        <RowItemDetail item={[mockItem[1]]} parentIndex={0} />
      </ThemeProvider>
    );
    expect(screen.getByTestId('empty-placeholder-icon')).toBeInTheDocument();
    consoleErrorSpy.mockRestore();
  });

  it('renders Pill components when pill.label is an array', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <RowItemDetail item={[mockItem[0]]} parentIndex={0} />
      </ThemeProvider>
    );
    expect(screen.getAllByTestId('pill')).toHaveLength(2);
    expect(screen.getByText('Pill 1')).toBeInTheDocument();
    expect(screen.getByText('Pill 2')).toBeInTheDocument();
  });

  it('renders EmptyPlaceholderIcon when pill.label is not an array', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <RowItemDetail item={[mockItem[2]]} parentIndex={0} />
      </ThemeProvider>
    );
    expect(screen.getByTestId('empty-placeholder-icon')).toBeInTheDocument();
  });
});
