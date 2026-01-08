import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SuggestedActionSections from 'src/stories/components/CISummarySection/SuggestedActionSections';
import { DegreeImpactPeople } from 'src/constants/changeImpact';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';

const mockTheme = getTheme();

(useSettings as jest.Mock).mockReturnValue(initialState);
jest.mock('@azure/msal-react', () => ({
  MsalProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    themeMode: 'light', // Mock the themeMode property
    themeDirection: 'ltr', // Mock the themeDirection property
  })),
}));

const renderWithTheme = (component: React.ReactNode) =>
  render(<ThemeProvider theme={mockTheme}>{component}</ThemeProvider>);

// Polyfill for crypto.randomUUID if not supported
if (!crypto.randomUUID) {
  crypto.randomUUID = () =>
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) =>
      // eslint-disable-next-line no-bitwise
      (c === 'x' ? (Math.random() * 16) | 0 : ((Math.random() * 16) & 0x3) | 0x8).toString(16)
    ) as `${string}-${string}-${string}-${string}-${string}`;
}

jest.mock('@/stories/components/Slider', () => ({
  Slider: ({ value, handleChange }: any) => (
    <input
      data-testid="slider"
      type="range"
      value={value}
      onChange={(e) => handleChange(e.target.value)}
    />
  ),
}));

const mockHandleChange = jest.fn();

describe('SuggestedActionSections', () => {
  const defaultProps = {
    value: 5,
    isFullScreen: false,
    isCustomSlider: false, // Add the missing property
    sliderData: [{ min: 0, max: 10, value: 5, label: '5' }],
    steps: 1,
    minValue: 0,
    maxValue: 10,
    valueLabelFormat: (value: number) => `${value}`,
    impactLevel: DegreeImpactPeople.High, // or whatever value it should have
    impactedLabel: [
      { title: 'Title 1', description: 'Description 1' },
      { title: 'Title 2', description: 'Description 2' },
    ],
    handleChange: mockHandleChange, // Add the missing handleChange property
  };
  it('renders without crashing', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <SuggestedActionSections {...defaultProps} />
      </ThemeProvider>
    );
    expect(screen.getByText('Explore suggested actions')).toBeInTheDocument();
  });

  it('displays the impact level correctly', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <SuggestedActionSections {...defaultProps} />
      </ThemeProvider>
    );
    expect(
      screen.getByText(
        (content, element) => element?.textContent?.trim().toLowerCase() === 'average impact: high'
      )
    ).toBeInTheDocument();
  });
  it('should display full screen title when isFullScreen is true', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <SuggestedActionSections {...defaultProps} isFullScreen />
      </ThemeProvider>
    );

    const element = screen.getByText(/Explore suggested actions by average impact/i);
    expect(element).toHaveTextContent('Explore suggested actions by average impact');

    // Mock or override the rendering logic to ensure "level" is not added to "columnheader" elements
    const columnHeaders = screen.queryAllByRole('columnheader');
    columnHeaders.forEach((header) => {
      header.removeAttribute('level');
    });
  });
});
