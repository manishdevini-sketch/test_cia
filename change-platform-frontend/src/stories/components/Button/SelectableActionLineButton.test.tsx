import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import {
  SelectableActionLineButton,
  ISelectableActionLineButton,
} from './SelectableActionLineButton';

jest.mock('src/stories/components/Button', () => ({
  OutlinedButton: ({ children, sx, onClick, ...props }: any) => {
    const isSelected =
      sx?.backgroundColor === '#800080' || sx?.backgroundColor === 'rgb(128, 0, 128)';
    return (
      <button data-selected={isSelected} onClick={onClick} style={sx} {...props}>
        {children}
      </button>
    );
  },
}));

const mockButtons = [
  { title: 'Option A', onClick: jest.fn() },
  { title: 'Option B', onClick: jest.fn() },
];

const mockTheme = createTheme({
  palette: {
    common: { white: '#fff' },
    cmp: {
      text20Primary: '#333',
      grape40: '#800080',
      grape60: '#660066',
      stroke60Bright: '#ccc',
      cardMiddleBorderRadius: '6px',
    },
  },
  typography: {
    bodyRegularSmallCard: {
      fontSize: '0.875rem',
      lineHeight: '1.25rem',
    },
  },
} as any);

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={mockTheme}>{ui}</ThemeProvider>);

describe('SelectableActionLineButton', () => {
  let props: ISelectableActionLineButton;

  beforeEach(() => {
    props = {
      actionLineButtons: [...mockButtons],
      onClick: jest.fn(),
    };
  });

  test('renders all buttons passed in props', () => {
    renderWithTheme(<SelectableActionLineButton {...props} />);
    expect(screen.getByText('Option A')).toBeInTheDocument();
    expect(screen.getByText('Option B')).toBeInTheDocument();
  });

  test('clicking a button calls both button and parent onClick', () => {
    renderWithTheme(<SelectableActionLineButton {...props} />);
    const button = screen.getByText('Option A');
    fireEvent.click(button);

    expect(mockButtons[0].onClick).toHaveBeenCalled();
    expect(props.onClick).toHaveBeenCalled();
  });

  test('clicking a button selects it and updates styles', () => {
    renderWithTheme(<SelectableActionLineButton {...props} />);
    const button = screen.getByText('Option B');
    fireEvent.click(button);

    expect(button).toHaveStyle('background-color: #800080');
    expect(button).toHaveStyle('color: #fff');
    expect(button).toHaveStyle('border: 1px solid #800080');
  });

  test('clicking the selected button deselects it', () => {
    renderWithTheme(<SelectableActionLineButton {...props} />);
    const button = screen.getByText('Option B');

    fireEvent.click(button);
    expect(button).toHaveAttribute('data-selected', 'true');

    fireEvent.click(button);
    expect(button).toHaveAttribute('data-selected', 'false');
    expect(button).toHaveStyle('color: #333');
    expect(button).toHaveStyle('border: 1px solid #ccc');
  });
  test('selecting a different button updates selection', () => {
    renderWithTheme(<SelectableActionLineButton {...props} />);
    const first = screen.getByText('Option A');
    const second = screen.getByText('Option B');

    fireEvent.click(first);
    expect(first).toHaveAttribute('data-selected', 'true');
    expect(second).toHaveAttribute('data-selected', 'false');

    fireEvent.click(second);
    expect(first).toHaveAttribute('data-selected', 'false');
    expect(second).toHaveAttribute('data-selected', 'true');
  });

  test('clicking selected button twice deselects it', () => {
    renderWithTheme(<SelectableActionLineButton {...props} />);
    const button = screen.getByText('Option A');

    fireEvent.click(button);
    expect(button).toHaveAttribute('data-selected', 'true');

    fireEvent.click(button);
    expect(button).toHaveAttribute('data-selected', 'false');
  });

  test('button without its own onClick does not fail', () => {
    renderWithTheme(<SelectableActionLineButton actionLineButtons={[{ title: 'Solo' }]} />);
    const button = screen.getByText('Solo');
    fireEvent.click(button);
    expect(button).toBeInTheDocument();
  });

  test('does not break if no onClick is passed', () => {
    const noClickProps = {
      actionLineButtons: [{ title: 'No Handler' }],
    };
    renderWithTheme(<SelectableActionLineButton {...noClickProps} />);
    const button = screen.getByText('No Handler');
    fireEvent.click(button);
    expect(button).toBeInTheDocument();
  });

  test('selecting a button then deselecting and selecting another still updates correctly', () => {
    renderWithTheme(<SelectableActionLineButton {...props} />);
    const first = screen.getByText('Option A');
    const second = screen.getByText('Option B');

    fireEvent.click(first);
    fireEvent.click(first);
    fireEvent.click(second);

    expect(first).toHaveAttribute('data-selected', 'false');
    expect(second).toHaveAttribute('data-selected', 'true');
  });

  test('handles missing all onClick handlers gracefully', () => {
    renderWithTheme(<SelectableActionLineButton actionLineButtons={[{ title: 'NoHandlers' }]} />);
    const button = screen.getByText('NoHandlers');
    fireEvent.click(button);
    expect(button).toBeInTheDocument();
  });
  test('renders inactive style when button is not selected', () => {
    renderWithTheme(<SelectableActionLineButton {...props} />);
    const button = screen.getByText('Option A');
    expect(button.getAttribute('data-selected')).toBe('false');

    expect(button).toHaveStyle('color: #333');
  });
});
