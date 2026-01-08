import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ChangeImpactSummaryTooltip, {
  IChangeImpactSummaryTooltipProps,
} from 'src/stories/components/CISummarySection/CISummaryTooltip';
import { ThemeProvider } from '@mui/material/styles';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';

const theme = getTheme();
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
  render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);

describe('ChangeImpactSummaryTooltip', () => {
  const defaultProps: IChangeImpactSummaryTooltipProps = {
    open: true,
    setOpen: jest.fn(),
    isFullScreen: false,
    setFullScreen: jest.fn(),
    totalChangeImpact: 5,
    category: 'people',
    subCategory: 'cultureandbehavior',
    changeImpactList: <div data-testid="change-impact-list">Change Impact List</div>,
    employeeDetails: <div data-testid="employee-details">Employee Details</div>,
    suggestedAction: <div data-testid="suggested-action">Suggested Action</div>,
  };

  it('renders the tooltip with the correct title and content', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} />);
    expect(screen.getByText('Culture and behavior')).toBeInTheDocument();
    expect(screen.getByText('Impacts: 5')).toBeInTheDocument();
    expect(screen.getByTestId('change-impact-list')).toBeInTheDocument();
    expect(screen.getByTestId('employee-details')).toBeInTheDocument();
    expect(screen.getByTestId('suggested-action')).toBeInTheDocument();
  });
  it('renders the tooltip with a single impact', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} totalChangeImpact={1} />);
    expect(screen.getByText('Impact: 1')).toBeInTheDocument();
  });
  it('calls setOpen and setFullScreen when close button is clicked', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} />);
    const closeButton = screen.getByLabelText('close');
    fireEvent.click(closeButton);
    expect(defaultProps.setOpen).toHaveBeenCalledWith(false);
    expect(defaultProps.setFullScreen).toHaveBeenCalledWith(false);
  });
  it('toggles fullscreen mode when the fullscreen button is clicked', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} />);
    const fullScreenButton = screen.getByLabelText('open-full');
    fireEvent.click(fullScreenButton);
    expect(defaultProps.setFullScreen).toHaveBeenCalledWith(true);
  });

  it('renders the correct title for "leadership" subCategory', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="leadership" />);
    expect(screen.getByText('Leadership')).toBeInTheDocument();
  });

  it('renders the correct title for "inclusionanddiversity" subCategory', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="inclusionanddiversity" />
    );
    expect(screen.getByText('Inclusion and diversity')).toBeInTheDocument();
  });
  it('renders the correct title for "employeeexperience" subCategory', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="employeeexperience" />
    );
    expect(screen.getByText('Employee experience')).toBeInTheDocument();
  });
  it('renders the correct title for "governance" subCategory', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="governance" />);
    expect(screen.getByText('Governance')).toBeInTheDocument();
  });
  it('renders the correct title for "organizationaldesign" subCategory', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="organizationaldesign" />
    );
    expect(screen.getByText('Organizational design')).toBeInTheDocument();
  });
  it('renders the correct title for "rolesandresponsibilities" subCategory', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="rolesandresponsibilities" />
    );
    expect(screen.getByText('Roles and responsibilities')).toBeInTheDocument();
  });
  it('renders the correct title for "sustainability" subCategory', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="sustainability" />);
    expect(screen.getByText('Sustainability')).toBeInTheDocument();
  });
  it('renders the correct title for "waysofworking" subCategory', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="waysofworking" />);
    expect(screen.getByText('Ways of working')).toBeInTheDocument();
  });
  it('renders the correct title for "insightsandreporting" subCategory', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="insightsandreporting" />
    );
    expect(screen.getByText('Insights and reporting')).toBeInTheDocument();
  });
  it('renders the correct title for "security" subCategory', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="security" />);
    expect(screen.getByText('Security')).toBeInTheDocument();
  });
  it('renders the correct title for "systemsandplatforms" subCategory', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="systemsandplatforms" />
    );
    expect(screen.getByText('Systems and platforms')).toBeInTheDocument();
  });
  it('renders the correct title for "people" subCategory', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="people" />);
    expect(screen.getByText('People')).toBeInTheDocument();
  });

  it('calls setFullScreen with false when fullscreen mode is already active', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} isFullScreen />);
    const fullScreenButton = screen.getByLabelText('open-full');
    fireEvent.click(fullScreenButton);
    expect(defaultProps.setFullScreen).toHaveBeenCalledWith(false);
  });
  it('renders correct title when subCategory is "learningandskilling"', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="learningandskilling" />
    );
    expect(screen.getByText('Learning and skilling')).toBeInTheDocument();
  });

  it('renders correct title when subCategory is "operatingmodel"', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="operatingmodel" />);
    expect(screen.getByText('Operating model')).toBeInTheDocument();
  });
  it('renders correct title when subCategory is "processandprocedures"', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="processandprocedures" />
    );
    expect(screen.getByText('Process and procedures')).toBeInTheDocument();
  });
  it('renders correct title when subCategory is "toolsandtemplates"', () => {
    renderWithTheme(
      <ChangeImpactSummaryTooltip {...defaultProps} subCategory="toolsandtemplates" />
    );
    expect(screen.getByText('Tools and templates')).toBeInTheDocument();
  });
  it('renders correct title when subCategory is "process"', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="process" />);
    expect(screen.getByText('Process')).toBeInTheDocument();
  });
  it('renders correct title when subCategory is "technology"', () => {
    renderWithTheme(<ChangeImpactSummaryTooltip {...defaultProps} subCategory="technology" />);
    expect(screen.getByText('Technology')).toBeInTheDocument();
  });
});
