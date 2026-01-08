// react
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// components
import { getTheme } from 'src/theme';

// mui
import { ThemeProvider } from '@mui/material/styles';

// contexts
import { SettingsProvider } from 'src/contexts/SettingsContext';
import Slider from 'src/stories/components/Slider/Slider';

// Mock Material-UI components
jest.mock('@mui/material', () => ({
  ...jest.requireActual('@mui/material'),
  Slider: ({
    value,
    onChange,
    step,
    marks,
    min,
    max,
    valueLabelDisplay,
    valueLabelFormat,
    sx,
    ...props
  }) => (
    <input
      type="range"
      data-testid="mui-slider"
      value={value}
      onChange={(e) => onChange(e, parseInt(e.target.value))}
      step={step}
      min={min}
      max={max}
      {...(marks ? { 'data-marks': JSON.stringify(marks) } : {})}
      {...(valueLabelDisplay ? { 'data-value-label-display': valueLabelDisplay } : {})}
      {...(valueLabelFormat ? { 'data-value-label-format': valueLabelFormat(value) } : {})}
      style={sx}
      {...props}
    />
  ),
  Stack: ({ children, sx, direction, justifyContent, alignItems }) => (
    <div
      data-testid="stack"
      style={{ display: 'flex', flexDirection: direction, justifyContent, alignItems, ...sx }}
    >
      {children}
    </div>
  ),
  Typography: ({ children, sx }) => (
    <span data-testid="typography" style={sx}>
      {children}
    </span>
  ),
}));

// Mock getTheme to resolve theme-related error
jest.mock('src/theme', () => ({
  getTheme: jest.fn(() => ({
    palette: {
      primary: { main: '#1976d2' },
      grey: { 1950: '#e0e0e0' },
      common: { white: '#fff', black: '#000' },
    },
    newPalette: {
      primary: { main: '#1976d2' },
      common: { white: '#fff', black: '#000' },
      neutrals: { 20: '#333' },
    },
    newTypography: {
      graph: { label: { axis: { s: {} } } },
      fontWeightMedium: 500,
      label: { regular: { s: {} } },
    },
    spacing: (value) => `${value * 8}px`,
    applyStyles: jest.fn(() => ({})),
  })),
}));

// Sample slider data for testing
const mockSliderData = [
  { value: 0, label: 'Low' },
  { value: 50, label: 'Medium' },
  { value: 100, label: 'High' },
];

// Default props
const defaultProps = {
  value: 50,
  handleChange: jest.fn(),
  minValue: 0,
  maxValue: 100,
  steps: 1,
  marks: false,
  isCustomSlider: false,
};

describe('Slider', () => {
  // Checks if the slider container renders correctly
  it('should render the slider container', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const slider = screen.getByTestId('mui-slider');
    expect(slider).toBeInTheDocument();
  });

  // Verifies that the slider renders with correct value, min, max, and step
  it('should render slider with correct attributes', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const slider = screen.getByTestId('mui-slider');
    expect(slider).toHaveAttribute('value', '50');
    expect(slider).toHaveAttribute('min', '0');
    expect(slider).toHaveAttribute('max', '100');
    expect(slider).toHaveAttribute('step', '1');
  });

  // Ensures the handleChange callback is called when the slider value changes
  it('should call handleChange on value change', () => {
    const handleChange = jest.fn();
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} handleChange={handleChange} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const slider = screen.getByTestId('mui-slider');
    fireEvent.change(slider, { target: { value: '75' } });
    expect(handleChange).toHaveBeenCalledWith(expect.anything(), 75);
  });

  // Verifies that marks are applied when marks prop is true
  it('should render marks when marks prop is true', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} marks />
        </ThemeProvider>
      </SettingsProvider>
    );

    const slider = screen.getByTestId('mui-slider');
    expect(slider).toHaveAttribute('data-marks', JSON.stringify(true));
  });

  // Checks if custom slider data is used as marks when isCustomSlider is true
  it('should use sliderData as marks for custom slider', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} sliderData={mockSliderData} isCustomSlider />
        </ThemeProvider>
      </SettingsProvider>
    );

    const slider = screen.getByTestId('mui-slider');
    expect(slider).toHaveAttribute('data-marks', JSON.stringify(mockSliderData));
  });

  // Ensures custom labels are rendered when isCustomSlider is true
  it('should render custom labels for custom slider', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} sliderData={mockSliderData} isCustomSlider />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(screen.getByText('Low')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getAllByTestId('typography')).toHaveLength(3);
  });

  // Verifies that no labels are rendered when isCustomSlider is false
  it('should not render labels when isCustomSlider is false', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} sliderData={mockSliderData} isCustomSlider={false} />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(screen.queryByText('Low')).not.toBeInTheDocument();
    expect(screen.queryByText('Medium')).not.toBeInTheDocument();
    expect(screen.queryByText('High')).not.toBeInTheDocument();
    expect(screen.queryAllByTestId('typography')).toHaveLength(0);
  });

  // Checks if valueLabelFormat is applied correctly
  it('should apply valueLabelFormat when provided', () => {
    const valueLabelFormat = (val: number) => `${val}%`;
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} valueLabelFormat={valueLabelFormat} />
        </ThemeProvider>
      </SettingsProvider>
    );

    const slider = screen.getByTestId('mui-slider');
    expect(slider).toHaveAttribute('data-value-label-format', '50%');
  });

  // Ensures the component unmounts cleanly without throwing errors
  it('should unmount correctly without errors', () => {
    const { unmount } = render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(() => unmount()).not.toThrow();
  });

  // Verifies that the component matches the snapshot
  it('should match snapshot', () => {
    const { asFragment } = render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme()}>
          <Slider {...defaultProps} />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(asFragment()).toMatchSnapshot();
  });
});
