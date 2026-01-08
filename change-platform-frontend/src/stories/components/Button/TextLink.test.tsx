import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { TextLink } from './TextLink';
import '@testing-library/jest-dom';

jest.mock('src/stories/components/Iconify', () => ({
  Iconify: ({ icon, sx }: any) => <span data-testid="iconify" data-icon={icon} style={sx} />,
}));

jest.mock('next/link', () => {
  return ({ href, children }: any) => <a href={href}>{children}</a>;
});

const mockTheme = createTheme({
  typography: {
    fontWeightNormal: 400,
    graphTextSmall: {
      fontSize: '0.875rem',
      lineHeight: '1.25rem',
    },
  },
  newPalette: {
    neutrals: { 20: '#333333' },
  },
  spacing: (factor: number) => `${8 * factor}px`,
} as any);

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={mockTheme}>{ui}</ThemeProvider>);

describe('TextLink', () => {
  const baseProps = {
    href: '/test-link',
    children: 'Click here',
    icon: 'mdi:arrow-right',
  };

  test('renders children and icon', () => {
    renderWithTheme(<TextLink {...baseProps} />);
    expect(screen.getByText('Click here')).toBeInTheDocument();
    expect(screen.getByTestId('iconify')).toHaveAttribute('data-icon', 'mdi:arrow-right');
  });

  test('renders correct href in anchor tag', () => {
    renderWithTheme(<TextLink {...baseProps} />);
    const anchor = screen.getByRole('link');
    expect(anchor).toHaveAttribute('href', '/test-link');
  });

  test('calls onClick when clicked', () => {
    const onClick = jest.fn();
    renderWithTheme(<TextLink {...baseProps} onClick={onClick} />);
    const text = screen.getByText('Click here');
    fireEvent.click(text);
    expect(onClick).toHaveBeenCalled();
  });

  test('applies custom sx styles', () => {
    renderWithTheme(<TextLink {...baseProps} sx={{ backgroundColor: 'yellow' }} />);
    const text = screen.getByText('Click here');
    expect(text).toHaveStyle('background-color: yellow');
  });

  test('renders with empty icon when icon is not provided', () => {
    renderWithTheme(<TextLink href="/no-icon">No Icon</TextLink>);
    const icon = screen.getByTestId('iconify');
    expect(icon).toBeInTheDocument();
    expect(icon.hasAttribute('data-icon')).toBe(false);
  });
});
