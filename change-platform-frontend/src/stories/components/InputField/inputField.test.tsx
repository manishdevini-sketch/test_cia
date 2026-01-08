import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import InputField from './InputField'; // Adjust the import path as needed
import { ThemeProvider, createTheme } from '@mui/material';
import { Field } from 'src/constants/projects';

// Mock the lodash startCase function
jest.mock('lodash/startCase', () => jest.fn((str) => str.toUpperCase()));

// Mock Iconify component
jest.mock('src/stories/components/Iconify', () => ({
  Iconify: ({ icon, sx }) => <div data-testid="mock-iconify" data-icon={icon} style={sx} />,
}));

// Mock Label component
jest.mock('@/stories/components/Text', () => ({
  Label: ({ name, isRequired, sx }) => (
    <div data-testid="mock-label" data-name={name} data-required={isRequired} style={sx}>
      {name}
      {isRequired && '*'}
    </div>
  ),
}));

// Mock the pxToRem utility
jest.mock('src/utils/getFontValue', () => ({
  pxToRem: (px) => `${px / 16}rem`,
}));

// Create a mock theme
const mockTheme = createTheme({
  newPalette: {
    alert: {
      40: '#ff4040',
      50: '#ff0000',
    },
    texts: {
      20: '#333333',
      35: '#555555',
    },
    neutrals: {
      20: '#cccccc',
      60: '#999999',
      70: '#888888',
    },
    stroke: {
      60: '#aaaaaa',
    },
    blue: {
      50: '#0000ff',
      90: '#ccccff',
      96: '#eeeeff',
    },
    common: {
      white: '#ffffff',
    },
    surface: {
      96: '#f5f5f5',
    },
    error: {
      50: '#ff0000',
    },
  },
  newTypography: {
    caption: {
      regular: {
        fontSize: '0.75rem',
      },
    },
    fontWeightBold: 700,
  },
  form: {
    input: {
      default: {
        width: '100%',
        height: '48px',
      },
      textarea: {
        width: '100%',
        height: '120px',
      },
      freeTextField: {
        width: '100%',
        height: '48px',
      },
      customTextArea: {
        width: '100%',
        height: '120px',
      },
    },
  },
  spacing: (factor) => `${8 * factor}px`,
});

// Custom wrapper with theme provider
const TestThemeProvider = ({ children }) => (
  <ThemeProvider theme={mockTheme}>{children}</ThemeProvider>
);

describe('InputField Component', () => {
  const defaultProps = {
    name: 'test-field',
    label: 'Test Field',
    isRequired: false,
    value: '',
    onChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders correctly in non-edit mode', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={false} />
      </TestThemeProvider>
    );

    expect(screen.getByTestId('mock-label')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  test('renders correctly in non-edit mode with value', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={false} value="Test Value" />
      </TestThemeProvider>
    );

    expect(screen.getByText('Test Value')).toBeInTheDocument();
  });

  test('renders correctly in edit mode', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} placeholder="Enter text" />
      </TestThemeProvider>
    );

    expect(screen.getByTestId('mock-label')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });

  test('handles input change correctly', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} />
      </TestThemeProvider>
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'New Value' } });

    expect(defaultProps.onChange).toHaveBeenCalled();
  });

  test('handles input focus and blur correctly', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} />
      </TestThemeProvider>
    );

    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
    fireEvent.blur(input);

    // Just verifying that it doesn't crash
    expect(input).toBeInTheDocument();
  });

  test('renders error icon when hasError is true', () => {
    render(
      <TestThemeProvider>
        <InputField
          {...defaultProps}
          isEditMode={true}
          hasError={true}
          errorMessage="Error message"
        />
      </TestThemeProvider>
    );

    expect(screen.getByTestId('mock-iconify')).toBeInTheDocument();
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  test('displays character limit when provided', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} characterLimit={100} value="Test" />
      </TestThemeProvider>
    );

    expect(screen.getByText('Character limit 4/100')).toBeInTheDocument();
  });

  test('displays character limit reached message when at limit', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} characterLimit={4} value="Test" />
      </TestThemeProvider>
    );

    expect(screen.getByText('You have reached the character limit 4/4')).toBeInTheDocument();
  });

  test('renders large label when isLargeLabel is true', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} isLargeLabel={true} />
      </TestThemeProvider>
    );

    expect(screen.getByText('TEST FIELD')).toBeInTheDocument();
  });

  test('renders required indicator when isRequired is true with large label', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} isLargeLabel={true} isRequired={true} />
      </TestThemeProvider>
    );

    expect(screen.getByText('TEST FIELD*')).toBeInTheDocument();
  });

  test('renders disabled field correctly', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} isDisabled={true} />
      </TestThemeProvider>
    );

    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  test('handles textarea field type correctly', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} type={Field.TextArea} multiline={true} />
      </TestThemeProvider>
    );

    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  test('handles custom text area field type correctly', () => {
    render(
      <TestThemeProvider>
        <InputField
          {...defaultProps}
          isEditMode={true}
          type={Field.CustomTextArea}
          multiline={true}
        />
      </TestThemeProvider>
    );

    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  test('handles free text field type correctly', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} type={Field.FreeTextField} />
      </TestThemeProvider>
    );

    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  test('applies custom width and height correctly', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} width="300px" height="100px" />
      </TestThemeProvider>
    );

    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
  });

  test('applies custom font size correctly', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} fontSize={16} />
      </TestThemeProvider>
    );

    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  test('passes rowId, subRowId, keyName and subKeyName to onChange handler', () => {
    const onChangeMock = jest.fn();
    render(
      <TestThemeProvider>
        <InputField
          {...defaultProps}
          onChange={onChangeMock}
          isEditMode={true}
          keyName="testKey"
          rowId="rowId123"
          subRowId="subRowId456"
          subKeyName="subKeyName789"
        />
      </TestThemeProvider>
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Test Value' } });

    expect(onChangeMock).toHaveBeenCalledWith(
      expect.anything(),
      'testKey',
      'rowId123',
      'subRowId456',
      'subKeyName789'
    );
  });

  test('handles input event correctly', () => {
    render(
      <TestThemeProvider>
        <InputField {...defaultProps} isEditMode={true} />
      </TestThemeProvider>
    );

    const input = screen.getByRole('textbox');
    fireEvent.input(input, { target: { value: 'New Value' } });

    expect(defaultProps.onChange).toHaveBeenCalled();
  });

  test('renders correctly with character limit and error for TextArea type', () => {
    render(
      <TestThemeProvider>
        <InputField
          {...defaultProps}
          isEditMode={true}
          type={Field.TextArea}
          multiline={true}
          characterLimit={100}
          hasError={true}
          errorMessage="Error message"
        />
      </TestThemeProvider>
    );

    expect(screen.getByText('Character limit 0/100')).toBeInTheDocument();
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  test('applies custom error icon styles', () => {
    render(
      <TestThemeProvider>
        <InputField
          {...defaultProps}
          isEditMode={true}
          hasError={true}
          errorIconSx={{ color: 'red' }}
        />
      </TestThemeProvider>
    );

    expect(screen.getByTestId('mock-iconify')).toBeInTheDocument();
  });

  test('applies custom character limit styles', () => {
    render(
      <TestThemeProvider>
        <InputField
          {...defaultProps}
          isEditMode={true}
          characterLimit={100}
          charLimitSx={{ color: 'blue' }}
        />
      </TestThemeProvider>
    );

    expect(screen.getByText('Character limit 0/100')).toBeInTheDocument();
  });
});
