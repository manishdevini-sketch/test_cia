import { render, screen } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Avatar from './Avatar';

describe('Avatar Component', () => {
  const theme = createTheme();

  const renderWithTheme = (ui) => {
    return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
  };

  test('renders Avatar with default color', () => {
    renderWithTheme(<Avatar>AB</Avatar>);
    const avatarElement = screen.getByTestId('avatar-test');
    expect(avatarElement).toBeInTheDocument();
  });

  test('renders Avatar with a specific color', () => {
    renderWithTheme(<Avatar color="primary">AB</Avatar>);
    const avatarElement = screen.getByText('AB');
    expect(avatarElement).toBeInTheDocument();
    expect(avatarElement).toHaveStyle(`background-color: ${theme.palette.primary.main}`);
  });

  test('renders Avatar with custom styles', () => {
    renderWithTheme(<Avatar sx={{ width: 50, height: 50 }}>CD</Avatar>);
    const avatarElement = screen.getByText('CD');
    expect(avatarElement).toHaveStyle('width: 50px');
    expect(avatarElement).toHaveStyle('height: 50px');
  });
});
