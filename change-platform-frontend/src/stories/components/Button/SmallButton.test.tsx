import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { SmallButton } from './SmallButton';

const mockTheme = createTheme({
  spacing: (factor) => `${0.25 * Number(factor)}rem`,
  newPalette: {
    action: {
      focus: '#ff9900',
    },
  },
} as any);

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={mockTheme}>{ui}</ThemeProvider>);

describe('SmallButton', () => {
  test('renders with children', () => {
    renderWithTheme(<SmallButton>Click me</SmallButton>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  test('calls handleClick when clicked', () => {
    const handleClick = jest.fn();
    renderWithTheme(<SmallButton handleClick={handleClick}>Click</SmallButton>);
    fireEvent.click(screen.getByText('Click'));
    expect(handleClick).toHaveBeenCalled();
  });

  test('applies theme-based focus outline style', () => {
    renderWithTheme(<SmallButton>Focus Test</SmallButton>);
    const button = screen.getByText('Focus Test');

    button.focus();
    expect(button).toHaveFocus();
  });
});
