import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RadioButtonItem from 'src/stories/components/RadioButtonItem/RadioButtonItem';

jest.mock('@mui/material/styles', () => ({
  ...jest.requireActual('@mui/material/styles'),
  useTheme: () => ({
    newPalette: {
      neutrals: {
        20: 'grey',
        60: 'darkgrey',
      },
      alert: {
        50: 'red',
      },
      blue: {
        20: 'blue',
      },
    },
    palette: {
      grey: {
        2050: 'lightgrey',
      },
    },
    typography: {
      bodyRegularSmallCard: {
        fontSize: '16px',
      },
      bodyRegularSmall: {
        fontSize: '14px',
      },
      fontFamily: 'Arial',
    },
    spacing: (factor) => `${factor * 8}px`,
  }),
}));
const defaultProps = {
  label: 'Test Label',
  isDisabled: false,
  hasError: false,
  size: 'medium' as const,
  onClick: jest.fn(),
  value: 'test-value',
  checked: false,
  sx: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    padding: 1,

    '&.Mui-checked': {
      '.MuiSvgIcon-root': {
        height: 2,
        width: 2,
        '&:first-of-type': {
          stroke: 'white',
          color: 'blue',
        },
        '&:last-of-type': {
          transform: 'scale(0.7)',
          color: 'blue',
        },
      },
    },

    ':not(&.Mui-checked)': {
      '.MuiSvgIcon-root': {
        height: 2,
        width: 2,
        '&:first-of-type': {
          stroke: 'transparent',
          color: 'grey',
          border: '0.125px transparent solid',
        },
        '&:last-of-type': {
          transform: 'scale(1.65)',
          color: 'white',
        },
      },
    },
    fontFamily: 'inherit',
    paddingTop: 0.25,
    margin: '0.875px 0',
    color: 'inherit',
    fontSize: 'inherit',
  },
};

describe('RadioButtonItem', () => {
  it('renders without crashing', () => {
    render(<RadioButtonItem {...defaultProps} />);
    expect(screen.getByRole('radio')).toBeInTheDocument();
  });

  it('displays the label', () => {
    render(<RadioButtonItem {...defaultProps} />);
    expect(screen.getByText(defaultProps.label)).toBeInTheDocument();
  });

  it('is disabled when isDisabled is true', () => {
    render(<RadioButtonItem {...defaultProps} isDisabled />);
    expect(screen.getByRole('radio')).toBeDisabled();
  });

  it('calls onClick when clicked', () => {
    render(<RadioButtonItem {...defaultProps} />);
    fireEvent.click(screen.getByRole('radio'));
    expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
  });

  it('is checked when checked is true', () => {
    render(<RadioButtonItem {...defaultProps} checked />);
    expect(screen.getByRole('radio')).toBeChecked();
  });

  it('renders with correct size', () => {
    render(<RadioButtonItem {...defaultProps} size="large" />);
    const radio = screen.getByRole('radio');
    expect(radio).toHaveStyle('height: 100%');
  });

  it('should render unchecked radio button when checked is false', () => {
    render(<RadioButtonItem label="Option" checked={false} />);
    const radioButton = screen.getByRole('radio');
    expect(radioButton).not.toHaveClass('Mui-checked');
  });

  it('should call onClick multiple times', () => {
    const handleClick = jest.fn();
    render(<RadioButtonItem label="Option" onClick={handleClick} />);
    const radioButton = screen.getByRole('radio');

    fireEvent.click(radioButton);
    fireEvent.click(radioButton); // Clicking again

    expect(handleClick).toHaveBeenCalledTimes(2); // Ensure onClick is triggered twice
  });
  it('should render with label color change when isDisabled is true', () => {
    render(<RadioButtonItem label="Option" isDisabled />);
    const label = screen.getByText('Option');
    expect(label).toHaveStyle('color:lightgrey'); // Assuming theme.palette.grey[2050] corresponds to this value
  });

  it('should render with error color when hasError is true', () => {
    render(<RadioButtonItem label="Option" hasError />);
    const label = screen.getByText('Option');
    expect(label).toHaveStyle('color:red'); // Assuming theme.newPalette.alert[50] corresponds to this value
  });

  it('should render with disabled and error when both isDisabled and hasError are true', () => {
    render(<RadioButtonItem label="Option" isDisabled hasError />);
    const label = screen.getByText('Option');
    expect(label).toHaveStyle('color:red'); // Error color
    const radioButton = screen.getByRole('radio');
    expect(radioButton).toBeDisabled(); // The radio button should be disabled
  });
});
