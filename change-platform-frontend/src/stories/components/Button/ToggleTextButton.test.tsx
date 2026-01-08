import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import ToggleTextButton, { IToggleTextButton } from './ToggleTextButton';

jest.mock('src/stories/components/Button', () => ({
  FilledButton: ({ children, sx, onClick, ...props }: any) => {
    const isActive = sx?.backgroundColor === '#111111';
    return (
      <button data-selected={isActive} style={sx} onClick={onClick} {...props}>
        {children}
      </button>
    );
  },
}));

const mockTheme = createTheme({
  spacing: (f) => `${f * 8}px`,
  palette: {
    grey: {
      1000: '#111111',
    },
    cmp: {
      darkGrey: '#555555',
      surfaceSurfaceHighest: '#eeeeee',
    },
  },
  newPalette: {
    cmp: {
      surfaceSurfaceHighest: '#eeeeee',
    },
  },
} as any);

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={mockTheme}>{ui}</ThemeProvider>);

describe('ToggleTextButton', () => {
  const defaultProps: IToggleTextButton = {
    titles: ['First', 'Second'],
    activeIndex: 1,
    handleClick: jest.fn(),
  };

  test('renders all button titles', () => {
    renderWithTheme(<ToggleTextButton {...defaultProps} />);
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  test('applies active style to the correct button', () => {
    renderWithTheme(<ToggleTextButton {...defaultProps} />);
    const activeButton = screen.getByText('Second');
    const inactiveButton = screen.getByText('First');

    expect(activeButton).toHaveAttribute('data-selected', 'true');
    expect(inactiveButton).toHaveAttribute('data-selected', 'false');
  });

  test('calls handleClick with correct index', () => {
    renderWithTheme(<ToggleTextButton {...defaultProps} />);
    const button = screen.getByText('First');
    fireEvent.click(button);
    expect(defaultProps.handleClick).toHaveBeenCalledWith(0);
  });

  test('renders icons if provided', () => {
    const propsWithIcons = {
      ...defaultProps,
      icons: ['mdi:star', 'mdi:heart'],
    };
    renderWithTheme(<ToggleTextButton {...propsWithIcons} />);
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  test('applies custom activeButtonSx and inactiveButtonSx styles', () => {
    const customActive = { backgroundColor: 'red' };
    const customInactive = { backgroundColor: 'blue' };
    renderWithTheme(
      <ToggleTextButton
        {...defaultProps}
        activeButtonSx={customActive}
        inactiveButtonSx={customInactive}
      />
    );

    const active = screen.getByText('Second');
    const inactive = screen.getByText('First');

    expect(active).toHaveStyle('background-color: red');
    expect(inactive).toHaveStyle('background-color: blue');
  });

  test('handles undefined links gracefully', () => {
    const propsWithoutLinks: IToggleTextButton = {
      ...defaultProps,
      links: undefined,
    };

    renderWithTheme(<ToggleTextButton {...propsWithoutLinks} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
  });
  test('handles fewer links than titles gracefully', () => {
    renderWithTheme(<ToggleTextButton {...defaultProps} links={['/first']} />);
    expect(screen.getByText('First')).toBeInTheDocument();
    expect(screen.getByText('Second')).toBeInTheDocument();
  });
});
