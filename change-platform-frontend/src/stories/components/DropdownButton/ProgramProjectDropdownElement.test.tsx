import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';

import {
  ProgramProjectDropdownElement,
  ProgramProjectDropdownElementProps,
} from 'src/stories/components/DropdownButton/ProgramProjectDropdownElement';

import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';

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

const theme = getTheme() || {
  palette: { primary: { main: '#000', violet: '#000' } },
  typography: { fontSize: 14, fontFamily: 'Arial', h1: { fontSize: '2rem' } }, // Ensure theme has a valid typography object
  spacing: (factor: number) => `${factor * 8}px`, // Add spacing function if required
};

const mockRouterReplace = jest.fn();

const mockHandleProgramOptionClick = jest.fn();
const mockHandleProjectOptionClick = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockRouterReplace,
  }),
  usePathname: () => '/cmp-my-programs/123',
}));

jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
}));

const defaultProps: ProgramProjectDropdownElementProps = {
  handleProgramOptionClick: mockHandleProgramOptionClick,
  handleProjectOptionClick: mockHandleProjectOptionClick,
  programOptions: [
    { id: 'program1', displayName: 'Program 1', hasProjects: true },
    { id: 'program2', displayName: 'Program 2', hasProjects: false },
  ],
  projectOptions: [
    { id: 'project1', name: 'Project 1', hasProjects: false },
    { id: 'project2', name: 'Project 2', hasProjects: false },
  ],
  selectedProgramId: '',
};

const renderWithTheme = (component: React.ReactNode) =>
  render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);
describe('ProgramProjectDropdownElement', () => {
  it('renders program options correctly', () => {
    renderWithTheme(<ProgramProjectDropdownElement {...defaultProps} />);
    expect(screen.getByText('Program 1')).toBeInTheDocument();
    expect(screen.getByText('Program 2')).toBeInTheDocument();
  });
  it('renders project options when a program is selected', () => {
    renderWithTheme(
      <ProgramProjectDropdownElement {...defaultProps} selectedProgramId="program1" />
    );
    expect(screen.getByText('Project 1')).toBeInTheDocument();
    expect(screen.getByText('Project 2')).toBeInTheDocument();
  });
  it('calls handleProgramOptionClick when a program is clicked', () => {
    renderWithTheme(<ProgramProjectDropdownElement {...defaultProps} />);
    const programButton = screen.getByText('Program 1');
    fireEvent.click(programButton);
    expect(mockHandleProgramOptionClick).toHaveBeenCalledWith('program1', true);
  });
  it('calls handleProjectOptionClick when a project is clicked', () => {
    renderWithTheme(
      <ProgramProjectDropdownElement {...defaultProps} selectedProgramId="program1" />
    );
    const projectButton = screen.getByText('Project 1');
    fireEvent.click(projectButton);
    expect(mockHandleProjectOptionClick).toHaveBeenCalledWith('project1');
  });

  it('renders "Filter your choice" title', () => {
    renderWithTheme(<ProgramProjectDropdownElement {...defaultProps} />);
    expect(screen.getByText('Filter your choice')).toBeInTheDocument();
  });
  it('renders "Programs" and "Projects" titles correctly', () => {
    renderWithTheme(<ProgramProjectDropdownElement {...defaultProps} />);
    expect(screen.getByText('Programs')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Program 1'));
    expect(screen.getByText('/ Projects')).toBeInTheDocument();
  });

  it('handles empty program options gracefully', () => {
    renderWithTheme(<ProgramProjectDropdownElement {...defaultProps} programOptions={[]} />);
    expect(screen.queryByText('Program 1')).not.toBeInTheDocument();
    expect(screen.queryByText('Program 2')).not.toBeInTheDocument();
  });

  it('handles empty project options gracefully', () => {
    renderWithTheme(
      <ProgramProjectDropdownElement
        {...defaultProps}
        selectedProgramId="program1"
        projectOptions={[]}
      />
    );
    expect(screen.queryByText('Project 1')).not.toBeInTheDocument();
    expect(screen.queryByText('Project 2')).not.toBeInTheDocument();
  });

  it('calls handleProgramOptionClick when "Programs" is clicked', () => {
    renderWithTheme(<ProgramProjectDropdownElement {...defaultProps} />);
    const programsTitle = screen.getByText('Programs');
    fireEvent.click(programsTitle);
    expect(mockHandleProgramOptionClick).toHaveBeenCalledWith('', true);
  });

  it('renders the correct shadow when projects are visible', () => {
    renderWithTheme(
      <ProgramProjectDropdownElement {...defaultProps} selectedProgramId="program1" />
    );
    const projectsContainer = screen.getByText('Project 1').closest('div');
    expect(projectsContainer).toHaveStyle('box-shadow: none');
  });
});
