import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SelectAllCheckbox from 'src/stories/components/TableDataAdd/SelectAllCheckbox';
import { ThemeProvider } from '@mui/material/styles';
import { getTheme } from 'src/theme';

const mockOnSelectChange = jest.fn();
const mockOnClick = jest.fn();

const renderWithTheme = (ui: React.ReactElement) => {
  const theme = getTheme();
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
};

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('src/theme', () => {
  const { createTheme } = require('@mui/material/styles');
  return {
    getTheme: jest.fn(() =>
      createTheme({
        palette: {
          cmp: {
            singleFilterDropdownCheckboxColor: '#ccc',
          },
        },
        newPalette: {
          surface: {
            95: '#f0f0f0',
            96: '#e0e0e0',
          },
          texts: {
            20: '#000000',
            60: '#999999',
          },
          neutrals: {
            20: '#333333',
          },
          common: {
            white: '#ffffff',
          },
          blue: {
            50: '#e3f2fd',
          },
        },
        newTypography: {
          label: {
            regular: {
              s: {
                fontSize: '14px',
                fontWeight: 400,
                lineHeight: '20px',
              },
            },
          },
        },
        spacing: (factor: number) => `${0.25 * factor}rem`,
      })
    ),
  };
});

describe('SelectAllCheckbox', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders correctly with default props', () => {
    renderWithTheme(
      <SelectAllCheckbox
        onSelectChange={mockOnSelectChange}
        onClick={mockOnClick}
        selectedCount={0}
      />
    );

    expect(screen.getByText('Select all')).toBeInTheDocument();
    expect(screen.getByText('Remove selected')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  test('calls onSelectChange when checkbox is clicked', () => {
    renderWithTheme(
      <SelectAllCheckbox
        onSelectChange={mockOnSelectChange}
        onClick={mockOnClick}
        selectedCount={0}
      />
    );

    fireEvent.click(screen.getByRole('checkbox'));
    expect(mockOnSelectChange).toHaveBeenCalled();
  });

  test('calls onClick when remove button is clicked', () => {
    renderWithTheme(
      <SelectAllCheckbox
        onSelectChange={mockOnSelectChange}
        onClick={mockOnClick}
        selectedCount={2}
      />
    );

    fireEvent.click(screen.getByLabelText(/Remove selected/i));
    expect(mockOnClick).toHaveBeenCalled();
  });

  test('disables checkbox and label when emptyData is true', () => {
    renderWithTheme(
      <SelectAllCheckbox
        onSelectChange={mockOnSelectChange}
        onClick={mockOnClick}
        selectedCount={0}
        emptyData
      />
    );

    expect(screen.getByRole('checkbox')).toBeDisabled();
    expect(screen.getByText('Select all')).toHaveStyle('color: #999999'); // or whatever your theme has
  });

  test('disables remove button when selectedCount is 0', () => {
    renderWithTheme(
      <SelectAllCheckbox
        onSelectChange={mockOnSelectChange}
        onClick={mockOnClick}
        selectedCount={0}
      />
    );

    expect(screen.getByRole('button', { name: /Remove selected/i })).toBeDisabled();
  });
});
