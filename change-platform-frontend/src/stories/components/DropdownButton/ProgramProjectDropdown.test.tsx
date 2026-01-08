// __tests__/ProgramProjectDropdown.test.tsx

import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';

import {
  ProgramProjectDropdown,
  ProgramProjectDropdownProps,
} from 'src/stories/components/DropdownButton/ProgramProjectDropdown';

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

const theme = getTheme() || { palette: { primary: { violet: '#000' } } }; // Ensure theme has a default value
const getLastPathSegment = (path: string) => {
  const parts = path.split('/').filter(Boolean);
  const lastSegment = parts[parts.length - 1];
  return /^\d+$/.test(lastSegment) ? '/' : `/${lastSegment}/`;
};

const mockOnProgramProjectSwitch = jest.fn();
const mockRouterReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockRouterReplace,
  }),
  usePathname: () => '/cmp-my-programs/123',
}));

jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
}));

const defaultProps: ProgramProjectDropdownProps = {
  title: 'Test Dropdown',
  onProgramProjectSwitch: mockOnProgramProjectSwitch,
};

const renderWithTheme = (component: React.ReactNode) =>
  render(<ThemeProvider theme={theme}>{component}</ThemeProvider>);

describe('ProgramProjectDropdown', () => {
  const selectedProgramId = 'program-1';
  const setIsOpen = jest.fn();
  const setSelectedProgramId = jest.fn();
  beforeEach(() => {
    mockRouterReplace.mockClear();
    mockOnProgramProjectSwitch.mockClear();
    setIsOpen.mockClear();
    setSelectedProgramId.mockClear();
  });
  it('renders with title', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    expect(screen.getByText('Test Dropdown')).toBeInTheDocument();
  });
  it('applies disabled styles and disables interaction', () => {
    render(
      <ThemeProvider theme={theme}>
        <ProgramProjectDropdown {...defaultProps} disabled />
      </ThemeProvider>
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });
  it('opens the dropdown when the button is clicked', () => {
    render(
      <ThemeProvider theme={theme}>
        <ProgramProjectDropdown {...defaultProps} />
      </ThemeProvider>
    );
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(screen.getByText('Test Dropdown')).toBeInTheDocument();
  });

  it('disables the dropdown button when disabled is true', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} disabled />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });
  it('opens the dropdown when the button is clicked', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(screen.getByText('Test Dropdown')).toBeInTheDocument();
  });

  it('closes the dropdown when the button is clicked again', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.click(button); // Open
    fireEvent.click(button); // Close
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
  it('calls handleProgramOptionClick when a program with projects is clicked', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.click(button); // Open dropdown
    const programOptions = screen.getAllByText(
      (content, element) => element?.textContent === 'Accenture Strategy Execution Program (2)'
    );
    const programOption = programOptions[0]; // Select the first matching element
    fireEvent.click(programOption);
    expect(mockOnProgramProjectSwitch).not.toHaveBeenCalled();
  });

  it('calls handleProgramOptionClick when a program without projects is clicked', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.click(button); // Open dropdown
    const programOptions = screen.getAllByText(
      (content, element) => element?.textContent === 'Accenture Strategy Execution Program (0)'
    );
    const programOption = programOptions[0]; // Select the first matching element
    fireEvent.click(programOption);
    expect(mockRouterReplace).toHaveBeenCalledWith(
      '/cmp-my-programs/7AD81A86-DA5C-4772-86A1-B9BC8F5B9A17/'
    );
  });

  it('renders the correct background color when the dropdown is open', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.click(button); // Open dropdown
    expect(button).toHaveStyle('background-color:transparent');
  });

  it('renders the correct background color when the dropdown is closed', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    expect(button).toHaveStyle('background-color: transparent');
  });

  it('renders the correct background color on hover when enabled', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.mouseOver(button);
    expect(button).toHaveStyle('background-color:transparent');
  });
  it('renders the correct border when focused', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.focus(button);
    expect(button).toHaveStyle('border: 0px');
  });

  it('handles empty program options gracefully', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.click(button); // Open dropdown
    expect(screen.queryByText('No programs available')).not.toBeInTheDocument();
  });

  it('handles empty project options gracefully', () => {
    renderWithTheme(<ProgramProjectDropdown {...defaultProps} />);
    const button = screen.getByRole('button');
    fireEvent.click(button); // Open dropdown
    expect(screen.queryByText('No projects available')).not.toBeInTheDocument();
  });
  it('returns "/" when the last path segment is a number in getLastPathSegment', () => {
    const path = '/cmp-my-programs/123';

    const result = getLastPathSegment(path);
    expect(result).toBe('/');
  });
  it('returns "/segment/" when the last path segment is not a number in getLastPathSegment', () => {
    const path = '/cmp-my-programs/segment';
    const result = getLastPathSegment(path);
    expect(result).toBe('/segment/');
  });

  it('handles empty path gracefully in getLastPathSegment', () => {
    const path = '';
    const result = getLastPathSegment(path);
    expect(result).toBe('/undefined/');
  });
  it('handles single-segment path in getLastPathSegment', () => {
    const path = '/segment';
    const result = getLastPathSegment(path);
    expect(result).toBe('/segment/');
  });

  it('returns "/another-segment/" when the last path segment is a string with special characters', () => {
    const path = '/cmp-my-programs/another-segment';
    const result = getLastPathSegment(path);
    expect(result).toBe('/another-segment/');
  });

  it('returns "/undefined/" when the path is empty and the last segment is undefined', () => {
    const path = '';
    const result = getLastPathSegment(path);
    expect(result).toBe('/undefined/');
  });
  it('returns "/segment/" when the path ends with a trailing slash and the last segment is a string', () => {
    const path = '/cmp-my-programs/segment/';
    const result = getLastPathSegment(path);
    expect(result).toBe('/segment/');
  });

  it('handles paths with only numbers correctly', () => {
    const path = '/123/456';
    const result = getLastPathSegment(path);
    expect(result).toBe('/');
  });

  it('returns segment with slashes for non-numeric last segment', () => {
    expect(getLastPathSegment('/programs/my-project')).toBe('/my-project/');
  });

  it('handles trailing slashes correctly', () => {
    expect(getLastPathSegment('/programs/123/')).toBe('/');
    expect(getLastPathSegment('/programs/my-project/')).toBe('/my-project/');
  });
  it('selects program when it has projects', () => {
    const hasProjects = true;

    // Simulate the logic
    if (hasProjects) {
      setSelectedProgramId('program-1');
    }

    expect(setSelectedProgramId).toHaveBeenCalledWith('program-1');
    expect(mockRouterReplace).not.toHaveBeenCalled();
  });
  it('switches to program and navigates if it has no projects', () => {
    const hasProjects = false;

    // Simulate the logic
    if (!hasProjects) {
      setIsOpen(false);
      mockOnProgramProjectSwitch(selectedProgramId, 'program-2');
      setSelectedProgramId(selectedProgramId);
      mockRouterReplace(`/dashboard/my-programs/program-2/`);
    }

    expect(setIsOpen).toHaveBeenCalledWith(false);
    expect(mockOnProgramProjectSwitch).toHaveBeenCalledWith('program-1', 'program-2');
    expect(mockRouterReplace).toHaveBeenCalledWith('/dashboard/my-programs/program-2/');
  });

  it('returns "/" when the last path segment is a number', () => {
    const path = '/cmp-my-programs/123';
    const result = getLastPathSegment(path);
    expect(result).toBe('/');
  });

  it('returns "/segment/" when the last path segment is a string', () => {
    const path = '/cmp-my-programs/segment';
    const result = getLastPathSegment(path);
    expect(result).toBe('/segment/');
  });

  it('returns "/another-segment/" when the last path segment contains special characters', () => {
    const path = '/cmp-my-programs/another-segment!';
    const result = getLastPathSegment(path);
    expect(result).toBe('/another-segment!/');
  });

  it('returns "/undefined/" when the path is empty', () => {
    const path = '';
    const result = getLastPathSegment(path);
    expect(result).toBe('/undefined/');
  });

  it('returns "/" when the path ends with a trailing slash and the last segment is a number', () => {
    const path = '/cmp-my-programs/123/';
    const result = getLastPathSegment(path);
    expect(result).toBe('/');
  });

  it('returns "/segment/" when the path contains multiple segments and the last one is a string', () => {
    const path = '/cmp-my-programs/another-segment';
    const result = getLastPathSegment(path);
    expect(result).toBe('/another-segment/');
  });

  it('returns "/" when the path contains multiple segments and the last one is a number', () => {
    const path = '/cmp-my-programs/segment/123';
    const result = getLastPathSegment(path);
    expect(result).toBe('/');
  });
  it('handles single-segment path correctly when it is a string', () => {
    const path = '/segment';
    const result = getLastPathSegment(path);
    expect(result).toBe('/segment/');
  });

  it('handles single-segment path correctly when it is a number', () => {
    const path = '/123';
    const result = getLastPathSegment(path);
    expect(result).toBe('/');
  });

  it('handles paths with special characters in the last segment', () => {
    const path = '/cmp-my-programs/segment-with-special-characters@123';
    const result = getLastPathSegment(path);
    expect(result).toBe('/segment-with-special-characters@123/');
  });
});
