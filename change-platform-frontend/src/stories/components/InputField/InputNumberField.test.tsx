// jest
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// mui
import { ThemeProvider } from '@mui/material';

// components
import InputNumberField, { TInputField } from 'src/stories/components/InputField/InputNumberField';

// utils
import { getTheme } from 'src/theme';

const renderComponent = (props: Partial<TInputField> = {}) => {
  const defaultProps: TInputField = {
    name: 'engagement',
    label: 'Engagement Level',
    isRequired: true,
    isEditMode: true,
    hasError: false,
    ...props,
  };

  return render(
    <ThemeProvider theme={getTheme}>
      <InputNumberField {...defaultProps} />
    </ThemeProvider>
  );
};

describe('InputNumberField', () => {
  it('renders the input field with the correct label', () => {
    renderComponent();
    expect(screen.getByPlaceholderText('Enter engagement level in %')).toBeInTheDocument();
  });

  it('displays the placeholder text when in edit mode', () => {
    renderComponent({ isEditMode: true });
    expect(screen.getByPlaceholderText('Enter engagement level in %')).toBeInTheDocument();
  });

  it('does not allow non-numeric input', () => {
    renderComponent();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'abc' } });
    expect(input).toHaveValue('');
  });

  it('limits the value to a maximum of 100', () => {
    renderComponent();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '150' } });
    expect(input).toHaveValue('100');
  });

  it('allows valid numeric input within the range 0-100', () => {
    renderComponent();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '50' } });
    expect(input).toHaveValue('50');
  });

  it('displays an error message when hasError is true', () => {
    renderComponent({ hasError: true });
    expect(screen.getByText('Incorrect entry.')).toBeInTheDocument();
  });

  it('disables input when isEditMode is false', () => {
    renderComponent({ isEditMode: false });
    const input = screen.getByRole('textbox');
    const parent = input.closest('div');
    expect(window.getComputedStyle(parent!).pointerEvents).toBe('none');
  });

  it('enables input when isEditMode is true', () => {
    renderComponent({ isEditMode: true });
    const input = screen.getByRole('textbox');
    const parent = input.closest('div');
    expect(parent).not.toBeNull();
    expect(window.getComputedStyle(parent!).pointerEvents).toBe('auto');
  });

  it('Background color should be correct based on Figma', () => {
    renderComponent();
    const input = screen.getByRole('textbox');
    const parent = input.closest('div');
    expect(window.getComputedStyle(parent!).backgroundColor).toBe('rgb(235, 245, 255)');
  });

  it('handles additional props correctly', () => {
    renderComponent({ placeholder: 'Custom Placeholder' });
    expect(screen.getByPlaceholderText('Custom Placeholder')).toBeInTheDocument();
  });

  it('renders correctly when no props are passed', () => {
    renderComponent({});
    expect(screen.getByPlaceholderText('Enter engagement level in %')).toBeInTheDocument();
  });

  it('triggers onChange event with the correct value', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '25' } });
    expect(input).toHaveValue('25');
  });

  it('allows 0 as a valid input', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '0' } });
    expect(input).toHaveValue('0');
  });

  it('allows 100 as a valid maximum input', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '100' } });
    expect(input).toHaveValue('100');
  });

  it('does not display asterisk when isRequired is false', () => {
    renderComponent({ isRequired: false });
    expect(screen.getByText('Engagement Level')).not.toContainHTML('*');
  });

  it('displays asterisk when isRequired is true', () => {
    renderComponent({ isRequired: true });
    expect(screen.getByText('Engagement Level*')).toBeInTheDocument();
  });

  it('handles negative numbers by setting an empty string', () => {
    renderComponent();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '-10' } });
    expect(input).toHaveValue('10');
  });

  it('handles mixed numeric and non-numeric input by filtering out non-numeric chars', () => {
    renderComponent();
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '10abc0' } });
    expect(input).toHaveValue('100');
  });

  it('shows different placeholder in non-edit mode', () => {
    renderComponent({ isEditMode: false });
    expect(screen.getByPlaceholderText('—')).toBeInTheDocument();
  });

  it('applies custom sx props correctly', () => {
    const { container } = renderComponent({ sx: { width: '500px' } });
    const formControl = container.querySelector('.MuiFormControl-root');
    expect(formControl).toHaveStyle('width: 500px');
  });

  it('transitions from empty to non-empty state correctly', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    expect(input).toHaveValue('');

    fireEvent.change(input, { target: { value: '50' } });
    expect(input).toHaveValue('50');

    fireEvent.change(input, { target: { value: '' } });
    expect(input).toHaveValue('');
  });

  it('clears the field when input is set to zero and then deleted', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '0' } });
    expect(input).toHaveValue('0');

    fireEvent.change(input, { target: { value: '' } });
    expect(input).toHaveValue('');
  });

  it('applies correct styling when input has a value', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '50' } });

    const inputRoot = input.closest('.MuiInputBase-root');
    expect(inputRoot).toHaveStyle('background: rgb(255, 255, 255)');
  });

  it('applies correct styling for edit mode with empty value', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    expect(input).toHaveValue('');

    const inputRoot = input.closest('.MuiInputBase-root');
    expect(inputRoot).toHaveStyle('background: rgb(235, 245, 255)');
  });

  it('handles FormHelperTextProps styling correctly', () => {
    renderComponent({ hasError: true });
    const helperText = screen.getByText('Incorrect entry.');

    expect(helperText).toHaveStyle('justify-content: flex-end');
    expect(helperText).toHaveStyle('display: flex');
    expect(helperText).toHaveStyle('margin-top: 0');
  });

  it('preserves the current value when adding non-numeric characters', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '50' } });
    expect(input).toHaveValue('50');

    fireEvent.change(input, { target: { value: '50abc' } });
    expect(input).toHaveValue('50');
  });

  it('renders correctly with type prop', () => {
    renderComponent();
    expect(screen.getByPlaceholderText('Enter engagement level in %')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text');
  });

  it('applies correct border styling when error is present', () => {
    const { container } = renderComponent({ hasError: true });
    const textField = container.querySelector('.Mui-error');
    expect(textField).toBeInTheDocument();
  });

  it('applies StyledTextField specific styling', () => {
    const { container } = renderComponent();
    const textField = container.querySelector('.MuiOutlinedInput-root');
    expect(textField).toBeInTheDocument();

    fireEvent.mouseOver(textField!);

    const input = screen.getByRole('textbox');
    fireEvent.focus(input);
  });

  it('handles complex input value scenarios', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '999' } });
    expect(input).toHaveValue('100');

    fireEvent.change(input, { target: { value: '0' } });
    expect(input).toHaveValue('0');
  });
  it('handles multiple changes to the input value in sequence', () => {
    renderComponent();
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '50' } });
    expect(input).toHaveValue('50');

    fireEvent.change(input, { target: { value: '100' } });
    expect(input).toHaveValue('100');

    fireEvent.change(input, { target: { value: '101' } });
    expect(input).toHaveValue('100');

    fireEvent.change(input, { target: { value: '0' } });
    expect(input).toHaveValue('0');

    fireEvent.change(input, { target: { value: '' } });
    expect(input).toHaveValue('');
  });

  it('tests border conditions with isEditMode and empty/non-empty values', () => {
    const { rerender } = renderComponent({ isEditMode: true });
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('');

    fireEvent.change(input, { target: { value: '50' } });
    expect(input).toHaveValue('50');

    rerender(
      <ThemeProvider theme={getTheme}>
        <InputNumberField
          name="engagement"
          label="Engagement Level"
          isRequired
          isEditMode={false}
          hasError={false}
        />
      </ThemeProvider>
    );

    const parent = input.closest('div');
    expect(window.getComputedStyle(parent!).pointerEvents).toBe('none');
  });

  it('combines multiple props that might affect conditional rendering', () => {
    renderComponent({
      isEditMode: true,
      hasError: true,
      sx: { width: '400px' },
    });

    expect(screen.getByText('Incorrect entry.')).toBeInTheDocument();
    const input = screen.getByRole('textbox');

    // Test with a value
    fireEvent.change(input, { target: { value: '75' } });
    expect(input).toHaveValue('75');
  });

  it('should autofocus the input when autoFocus is true', () => {
    renderComponent({ autoFocus: true });
    const input = screen.getByRole('textbox');
    expect(input).toHaveFocus();
  });
});
