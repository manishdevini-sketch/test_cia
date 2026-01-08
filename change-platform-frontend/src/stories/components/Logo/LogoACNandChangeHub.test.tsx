import { render, screen } from '@testing-library/react';
import { useMediaQuery } from '@mui/material';
import LogoACNandChangeHub from '@/stories/components/Logo/LogoACNandChangeHub';
import useAuth from 'src/hooks/useAuth';

jest.mock('src/hooks/useAuth', () => ({
  __esModule: true,
  default: jest.fn().mockReturnValue({
    landingPage: '/home', // mock the return value
  }),
}));

jest.mock('@mui/material', () => ({
  ...jest.requireActual('@mui/material'),
  useMediaQuery: jest.fn(),
}));

describe('LogoACNandChangeHub Component', () => {
  beforeEach(() => {
    // Mock landingPage returned from useAuth
    (useAuth as jest.Mock).mockReturnValue({ landingPage: '/dashboard' });
  });

  it('renders CP logo when type is "cp"', () => {
    (useMediaQuery as jest.Mock).mockReturnValue(true); // Large screen

    render(<LogoACNandChangeHub type="cp" />);
    const logo = screen.getByRole('img');
    expect(logo).toHaveAttribute('src', '/assets/logos/accenture-change-platform-logo.svg');
    expect(logo).toHaveStyle({ width: '160px' });
    expect(screen.getByRole('link')).toHaveAttribute('href', '/dashboard');
  });
  it('renders CID logo when type is "cid" and screen is large', () => {
    (useMediaQuery as jest.Mock).mockReturnValue(true); // Large screen

    render(<LogoACNandChangeHub type="cid" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', '/assets/logos/reinvention-navigator-logo.svg');
    expect(img).toHaveStyle({ width: '160px' });
    expect(img).toHaveStyle({ height: '40px' });
  });

  it('renders ACN logo when screen is small', () => {
    (useMediaQuery as jest.Mock).mockReturnValue(false); // Small screen

    render(<LogoACNandChangeHub />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', '/assets/logos/accenture-logo.svg');
    expect(img).toHaveStyle({ width: '36px' });
  });
});
