import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material';
import { getTheme } from 'src/theme';
import useAuth from 'src/hooks/useAuth';
import { useRouter } from 'next/navigation';
import HomePage from 'src/app/(main)/page';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-redux';
const mockStore = configureStore([]);
// Mock the useRouter hook
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
  usePathname: jest.fn(),
}));

// Mock the useAuth hook
jest.mock('src/hooks/useAuth', () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe('Home Page', () => {
  let store;

  beforeEach(() => {
    store = mockStore({});
    store.dispatch = jest.fn(); // Mock the dispatch function
  });
  it('should not render the login page when path is "/" and authenticated', () => {
    // arrange
    (useAuth as jest.Mock).mockReturnValue({
      pathname: '/cmp-my-programs/',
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
        <Provider store={store}>
          <HomePage />
        </Provider>
      </ThemeProvider>
    );

    // assert
    expect(screen.queryByText('Your login page content')).toBeNull();
  });
});
