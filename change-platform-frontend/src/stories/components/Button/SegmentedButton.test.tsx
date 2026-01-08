import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SegmentedButton, { ISegmentedButton } from './SegmentedButton';
import { ThemeProvider, createTheme } from '@mui/material/styles';

jest.mock('src/stories/components/Button', () => ({
  FilledButton: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}));
jest.mock('src/stories/components/Button', () => ({
  FilledButton: ({ children, sx = {}, ...props }: any) => (
    <button style={sx} {...props}>
      {children}
    </button>
  ),
}));

const mockTheme = createTheme({
  spacing: (factor) => `${0.25 * Number(factor)}rem`,
  typography: {
    fontWeightRegular: 400,
  },
  components: {},
  newPalette: {
    common: { white: '#ffffff' },
    blue: { 40: '#0055ff', 50: '#3366ff' },
    texts: { 20: '#333333', 60: '#999999' },
    surface: { 92: '#f4f4f4' },
    neutrals: { 20: '#cccccc' },
  },
  newTypography: {
    label: {
      regular: {
        s: {
          fontSize: '0.875rem',
          lineHeight: '1.25rem',
        },
      },
    },
  },
} as any);

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={mockTheme}>{ui}</ThemeProvider>);

describe('SegmentedButton Component', () => {
  const defaultProps: ISegmentedButton = {
    titles: ['Button 1', 'Button 2', 'Button 3'],
    activeIndex: 1,
    handleClick: jest.fn(),
  };

  test('renders the correct number of buttons (max 5)', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(3);
  });

  test('renders titles correctly', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} />);
    expect(screen.getByText('Button 1')).toBeInTheDocument();
    expect(screen.getByText('Button 2')).toBeInTheDocument();
    expect(screen.getByText('Button 3')).toBeInTheDocument();
  });

  test('calls handleClick with correct index when button clicked', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} />);
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);
    expect(defaultProps.handleClick).toHaveBeenCalledWith(0);
    fireEvent.click(buttons[2]);
    expect(defaultProps.handleClick).toHaveBeenCalledWith(2);
  });

  test('disables buttons if isDisabled is true', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} isDisabled />);
    const buttons = screen.getAllByRole('button');
    buttons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  test('applies surface border when surface prop is true', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} surface />);
    const button = screen.getByText('Button 1');
    const stackDiv = button.closest('div');
    expect(stackDiv).toHaveStyle('border: 1px solid #cccccc');
  });

  test('renders at most 5 buttons even if more titles are provided', () => {
    const manyTitles = Array.from({ length: 10 }, (_, i) => `Button ${i + 1}`);
    renderWithTheme(<SegmentedButton {...defaultProps} titles={manyTitles} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(5);
  });

  test('handles undefined links gracefully', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} links={undefined} />);
    expect(screen.getByText('Button 1')).toBeInTheDocument(); // No crash
  });

  test('handles case where size is not "small"', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} size="medium" />);
    const button = screen.getByText('Button 1');
    expect(button).toHaveStyle('padding: 2px 6px 3px 6px');
  });

  test('handles custom active and inactive button styles', () => {
    const customActive = { backgroundColor: 'red' };
    const customInactive = { backgroundColor: 'blue' };
    renderWithTheme(
      <SegmentedButton
        {...defaultProps}
        activeButtonSx={customActive}
        inactiveButtonSx={customInactive}
      />
    );

    const activeBtn = screen.getByText('Button 2');
    const inactiveBtn = screen.getByText('Button 1');

    expect(activeBtn).toHaveStyle('background-color: red');
    expect(inactiveBtn).toHaveStyle('background-color: blue');
  });

  test('renders small size buttons with small padding', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} size="small" />);
    const button = screen.getByText('Button 1');
    expect(button).toHaveStyle({ padding: '2px 6px 3px 6px' });
  });
  test('handles fewer links than titles gracefully', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} links={['/first']} />);
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  test('renders correct font size when size is small', () => {
    renderWithTheme(<SegmentedButton {...defaultProps} size="small" />);
    const button = screen.getByText('Button 1');
    expect(button).toHaveStyle('font-size: 0.875rem');
  });

  test('renders links when provided', () => {
    const propsWithLinks: ISegmentedButton = {
      ...defaultProps,
      links: ['#1', '#2', '#3'],
    };
    renderWithTheme(<SegmentedButton {...propsWithLinks} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBe(3);
  });
});
