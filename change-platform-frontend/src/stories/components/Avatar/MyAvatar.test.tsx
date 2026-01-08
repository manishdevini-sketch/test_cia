import { render, screen } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import MyAvatar from './MyAvatar';
import * as auth from 'src/auth/msal';
import * as utils from 'src/utils/createAvatar';

describe('MyAvatar Component', () => {
  const theme = createTheme();

  const renderWithTheme = (ui) => {
    return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
  };

  beforeEach(() => {
    jest.spyOn(auth, 'getAccountName').mockReturnValue('Test User');
    jest.spyOn(utils, 'default').mockReturnValue({ name: 'TU', color: 'primary' });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('renders MyAvatar with account name initials', () => {
    renderWithTheme(<MyAvatar />);
    const avatarElement = screen.getByText('TU');
    expect(avatarElement).toBeInTheDocument();
  });

  test('renders MyAvatar with correct color', () => {
    renderWithTheme(<MyAvatar />);
    const avatarElement = screen.getByText('TU');
    expect(avatarElement).toHaveStyle(`background-color: ${theme.palette.primary.main}`);
  });

  test('renders MyAvatar with default size', () => {
    renderWithTheme(<MyAvatar />);
    const avatarElement = screen.getByText('TU');
    expect(avatarElement).toHaveStyle('width: 44px');
    expect(avatarElement).toHaveStyle('height: 44px');
  });
});
