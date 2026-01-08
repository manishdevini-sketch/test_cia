// Note that this is a sample implementation that should help test a few
// components on the pages. I already took care of mocking router and hooks.

// jest
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// hooks
import useAuth from 'src/hooks/useAuth';

// next
import { useRouter } from 'next/navigation';

// components
import CMPLoginForm from 'src/app/cmp-login/CMPLoginForm';

// mui
import { ThemeProvider } from '@mui/material';

// theme
import { getTheme } from 'src/theme';

// Mock the useRouter hook
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));
// Mock the useAuth hook
jest.mock('src/hooks/useAuth', () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe('Login Page', () => {
  it('renders at least one button', () => {
    // arrange
    (useAuth as jest.Mock).mockReturnValue({
      isAuthenticated: true, // Mock the properties you need
      isInitialized: true,
    });
    const mockedRouter = {
      push: jest.fn(),
      return: jest.fn(() => {}),
      replace: jest.fn(() => {}),
    };

    // Set the mock implementation for useRouter
    (useRouter as jest.Mock).mockReturnValue(mockedRouter);

    // act
    render(
      <ThemeProvider theme={getTheme}>
        <CMPLoginForm />
      </ThemeProvider>
    );
    const button = screen.getByText('Get started');

    // assert
    expect(button).toBeInTheDocument();
  });
});
