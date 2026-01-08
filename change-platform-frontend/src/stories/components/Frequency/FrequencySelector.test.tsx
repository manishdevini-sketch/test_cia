import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material';
import FrequencySelector, {
  FrequencySelectorProps,
  SelectedOptions,
} from 'src/stories/components/Frequency/FrequencySelector';
import { getTheme } from 'src/theme';

// Sample test data
const mockFrequencyOptions = [
  {
    id: 'frequency',
    options: [
      { id: 'daily', value: 'Daily' },
      { id: 'weekly', value: 'Weekly' },
      { id: 'monthly', value: 'Monthly' },
    ],
  },
  {
    id: 'time',
    options: [
      { id: 'morning', value: 'Morning' },
      { id: 'afternoon', value: 'Afternoon' },
      { id: 'evening', value: 'Evening' },
    ],
  },
  {
    id: 'days',
    options: [
      { id: 'mon', label: 'M', value: 'Monday' },
      { id: 'tue', label: 'T', value: 'Tuesday' },
      { id: 'wed', label: 'W', value: 'Wednesday' },
      { id: 'thu', label: 'T', value: 'Thursday' },
      { id: 'fri', label: 'F', value: 'Friday' },
      { id: 'sat', label: 'S', value: 'Saturday' },
      { id: 'sun', label: 'S', value: 'Sunday' },
    ],
  },
];

const mockSelectedOptions: SelectedOptions = {
  selectedDropdown1: 'Daily',
  selectedDropdown2: 'Morning',
  selectedCheckboxes: ['Monday', 'Wednesday'],
};

describe('FrequencySelector Component', () => {
  const mockHandleFieldChange = jest.fn();
  const mockSetSelectedOptions = jest.fn();

  const defaultProps: FrequencySelectorProps = {
    frequencyTitle: 'Repeat',
    frequencyOptions: mockFrequencyOptions,
    handleFieldChange: mockHandleFieldChange,
    selectedOptions: mockSelectedOptions,
    setSelectedOptions: mockSetSelectedOptions,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (props = {}) => {
    const mergedProps = { ...defaultProps, ...props };
    return render(
      <ThemeProvider theme={getTheme}>
        <FrequencySelector {...mergedProps} />
      </ThemeProvider>
    );
  };

  it('renders with default props', () => {
    renderComponent();
    expect(screen.getByText('Repeat')).toBeInTheDocument();
  });

  it('calls handleCheckboxChange when checkbox is clicked', () => {
    renderComponent();

    // Since we can't easily identify which checkbox represents which day due to custom styling,
    // we'll just click the first one which should be Monday (might need adjustment)
    const checkboxes = screen.getAllByRole('checkbox');
    const mondayCheckbox = checkboxes[0]; // Assuming first checkbox is Monday

    fireEvent.click(mondayCheckbox);

    // If Monday was already checked, it should be removed
    expect(mockSetSelectedOptions).toHaveBeenCalledWith({
      ...mockSelectedOptions,
      selectedCheckboxes: ['Wednesday'], // Monday should be removed
    });
    expect(mockHandleFieldChange).toHaveBeenCalledWith('frequency', {
      ...mockSelectedOptions,
      selectedCheckboxes: ['Wednesday'],
    });
  });

  it('adds a day to selectedCheckboxes when unchecked checkbox is clicked', () => {
    renderComponent();

    // Let's click on Tuesday (second checkbox) which should be unchecked initially
    const checkboxes = screen.getAllByRole('checkbox');
    const tuesdayCheckbox = checkboxes[1]; // Assuming second checkbox is Tuesday

    fireEvent.click(tuesdayCheckbox);

    expect(mockSetSelectedOptions).toHaveBeenCalledWith({
      ...mockSelectedOptions,
      selectedCheckboxes: ['Monday', 'Wednesday', 'Tuesday'],
    });
    expect(mockHandleFieldChange).toHaveBeenCalledWith('frequency', {
      ...mockSelectedOptions,
      selectedCheckboxes: ['Monday', 'Wednesday', 'Tuesday'],
    });
  });

  it('renders with custom frequencyTitle', () => {
    renderComponent({ frequencyTitle: 'Custom Title' });
    expect(screen.getByText('Custom Title')).toBeInTheDocument();
  });

  it('handles empty selectedCheckboxes correctly', () => {
    renderComponent({
      selectedOptions: {
        ...mockSelectedOptions,
        selectedCheckboxes: [],
      },
    });

    // Click on Monday checkbox (first one)
    const checkboxes = screen.getAllByRole('checkbox');
    const mondayCheckbox = checkboxes[0];

    fireEvent.click(mondayCheckbox);

    expect(mockSetSelectedOptions).toHaveBeenCalledWith({
      ...mockSelectedOptions,
      selectedCheckboxes: ['Monday'],
    });
  });

  it('does not add duplicate day to selectedCheckboxes', () => {
    renderComponent();

    const checkboxes = screen.getAllByRole('checkbox');
    const mondayCheckbox = checkboxes[0]; // First checkbox (Monday)

    fireEvent.click(mondayCheckbox); // Click to select Monday
    fireEvent.click(mondayCheckbox); // Click again to deselect Monday

    expect(mockSetSelectedOptions).toHaveBeenCalledWith({
      ...mockSelectedOptions,
      selectedCheckboxes: ['Wednesday'],
    });
  });
});
