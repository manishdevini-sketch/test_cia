import React from 'react';
import { render, screen } from '@testing-library/react';
import Label, { ILabel } from 'src/stories/components/Text/Label';

const defaultProps: ILabel = {
  name: 'Test Label',
  isRequired: false,
  sx: {
    color: 'black',
    fontSize: '14px',
    fontWeight: 'bold',
  },
};

jest.mock('@mui/material/styles', () => ({
  ...jest.requireActual('@mui/material/styles'),
  useTheme: () => ({
    newTypography: {
      caption: {
        semibold: {
          fontWeight: 600,
        },
      },
    },
  }),
}));

describe('Label Component', () => {
  it('renders the label with the given name', () => {
    render(<Label {...defaultProps} />);
    expect(screen.getByText(/Test Label/i)).toBeInTheDocument();
  });

  it('renders the label with an asterisk if isRequired is true', () => {
    render(<Label {...defaultProps} isRequired />);
    expect(screen.getByText(/Test Label*/i)).toBeInTheDocument();
  });

  it('does not render an asterisk if isRequired is false', () => {
    const { getByText } = render(<Label {...defaultProps} isRequired={false} />);
    expect(getByText('Test Label')).toBeInTheDocument();
    expect(getByText('Test Label')).not.toHaveTextContent('*');
  });

  it('applies custom styles passed via sx prop', () => {
    const customStyles = { color: 'red' };
    const { getByText } = render(<Label {...defaultProps} sx={customStyles} />);
    expect(getByText('Test Label')).toHaveStyle('color: red');
  });

  it('renders correctly with default theme styles', () => {
    const { getByText } = render(<Label {...defaultProps} />);
    const labelElement = getByText('Test Label');
    expect(labelElement).toHaveStyle('font-weight: 700');
  });

  it('should render name with asterisk when isRequired is true', () => {
    render(<Label name="Label Name" isRequired />);
    const label = screen.getByText('Label Name*');
    expect(label).toBeInTheDocument();
    expect(label).toHaveTextContent('*');
  });

  it('should render name without asterisk when isRequired is false', () => {
    render(<Label name="Label Name" isRequired={false} />);
    const label = screen.getByText('Label Name');
    expect(label).toBeInTheDocument();
    expect(label).not.toHaveTextContent('*');
  });
});
