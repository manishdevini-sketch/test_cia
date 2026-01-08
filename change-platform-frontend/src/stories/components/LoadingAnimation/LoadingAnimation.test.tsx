// react
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// components
import LoadingAnimation from '@/stories/components/LoadingAnimation/LoadingAnimation';
import { getTheme } from 'src/theme';

// mui
import { ThemeProvider } from '@mui/material/styles';

// contexts
import { SettingsProvider } from 'src/contexts/SettingsContext';

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }) => (
      <div data-testid="motion-div" {...props}>
        {children}
      </div>
    ),
  },
}));

describe('LoadingAnimation', () => {
  // Checks if the loading animation container renders correctly
  it('should render the loading animation container', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme}>
          <LoadingAnimation />
        </ThemeProvider>
      </SettingsProvider>
    );

    const dots = screen.getAllByTestId('motion-div');
    expect(dots.length).toBe(3);
  });

  // Verifies that exactly three animated dots are rendered
  it('should render three animated dots', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme}>
          <LoadingAnimation />
        </ThemeProvider>
      </SettingsProvider>
    );

    const dots = screen.getAllByTestId('motion-div');
    expect(dots).toHaveLength(3);
  });

  // Ensures the animated dots have the correct style attributes
  it('should apply correct styles to animated dots', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme}>
          <LoadingAnimation />
        </ThemeProvider>
      </SettingsProvider>
    );

    const dots = screen.getAllByTestId('motion-div');

    dots.forEach((dot) => {
      expect(dot).toHaveStyle({
        width: '7px',
        height: '7px',
        borderRadius: '32px',
      });
    });
  });

  // Verifies that the component unmounts cleanly without throwing errors
  it('should unmount correctly without errors', () => {
    const { unmount } = render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme}>
          <LoadingAnimation />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(() => unmount()).not.toThrow();
  });

  // Ensures proper spacing (marginRight) between animated dots
  it('should maintain proper spacing between dots', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme}>
          <LoadingAnimation />
        </ThemeProvider>
      </SettingsProvider>
    );

    const dots = screen.getAllByTestId('motion-div');

    expect(dots[0]).toHaveStyle({ marginRight: '5px' });
    expect(dots[1]).toHaveStyle({ marginRight: '5px' });
  });

  // Verifies the animation positioning styles are correctly applied to each dot
  it('should animate the dots correctly', () => {
    render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme}>
          <LoadingAnimation />
        </ThemeProvider>
      </SettingsProvider>
    );

    const dots = screen.getAllByTestId('motion-div');

    expect(dots[0]).toHaveStyle({ position: 'relative', top: '5px' });
    expect(dots[1]).toHaveStyle({ position: 'relative', top: '5px' });
    expect(dots[2]).toHaveStyle({ position: 'relative', top: '5px' });
  });

  it('should match snapshot', () => {
    const { asFragment } = render(
      <SettingsProvider>
        <ThemeProvider theme={getTheme}>
          <LoadingAnimation />
        </ThemeProvider>
      </SettingsProvider>
    );

    expect(asFragment()).toMatchSnapshot();
  });
});
