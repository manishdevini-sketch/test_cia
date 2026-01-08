import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material';
import { getTheme } from 'src/theme';
import { SnackbarProvider, useSnackbar } from 'notistack';
import NotistackProvider from 'src/components/NotistackProvider';
import { IconButtonAnimate } from 'src/components/animate';
import { Iconify } from 'src/stories/components/Iconify';

import useSettings from 'src/hooks/useSettings';

jest.mock('src/hooks/useSettings', () => {
  return {
    __esModule: true,
    default: jest.fn(),
  };
});

beforeEach(() => {
  (useSettings as jest.Mock).mockReturnValue({
    themeMode: 'light',
    themeDirection: 'ltr',
  });
});

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

const TestComponent = () => {
  const { enqueueSnackbar } = useSnackbar();

  return (
    <button onClick={() => enqueueSnackbar('Test Snackbar', { variant: 'success' })}>
      Show Snackbar
    </button>
  );
};

describe('NotistackProvider Component', () => {
  it('renders children correctly', () => {
    render(
      <ThemeProvider theme={getTheme()}>
        <NotistackProvider>
          <div>Child Component</div>
        </NotistackProvider>
      </ThemeProvider>
    );

    expect(screen.getByText('Child Component')).toBeInTheDocument();
  });

  it('renders IconButtonAnimate with close action', () => {
    const key = '123';
    render(
      <SnackbarProvider>
        <IconButtonAnimate
          data-testid="icon-button"
          size="small"
          onClick={() => {}}
          sx={{ p: 0.5 }}
        >
          <Iconify icon={'eva:close-fill'} />
        </IconButtonAnimate>
      </SnackbarProvider>
    );

    const iconButton = screen.getByTestId('icon-button');
    expect(iconButton).toBeInTheDocument();
  });

  it('displays a snackbar when triggered', () => {
    render(
      <ThemeProvider theme={getTheme()}>
        <NotistackProvider>
          <TestComponent />
        </NotistackProvider>
      </ThemeProvider>
    );

    // Trigger the snackbar
    fireEvent.click(screen.getByText('Show Snackbar'));

    // Check if the snackbar is displayed
    expect(screen.getByText('Test Snackbar')).toBeInTheDocument();
  });
});
