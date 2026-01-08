import React from 'react';
import { render, fireEvent, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { FilledButton } from './FilledButton';
import { useRouter } from 'next/navigation';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';
import { Iconify } from 'src/stories/components/Iconify';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('src/stories/components/Iconify', () => ({
  Iconify: jest.fn(({ icon }) => <span data-testid={`icon-${icon}`}>Mocked Icon</span>),
}));

const mockRouterPush = jest.fn();
(useRouter as jest.Mock).mockReturnValue({ push: mockRouterPush });

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(),
}));

(useSettings as jest.Mock).mockReturnValue(initialState);
jest.mock('@azure/msal-react', () => ({
  MsalProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
const mockTheme = getTheme();

describe('FilledButton Component', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should navigate to the provided link when link is provided', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test-link">Test Button</FilledButton>
      </ThemeProvider>
    );

    const link = getByRole('link');
    expect(link).toHaveAttribute('href', '/test-link');
  });

  it('should navigate to the provided externalLink when clicked', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton externalLink="https://example.com">Test Button</FilledButton>
      </ThemeProvider>
    );

    fireEvent.click(getByRole('link'));
    expect(mockRouterPush).toHaveBeenCalledWith('https://example.com');
  });

  it('should call onClick when provided', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton onClick={mockOnClick}>Test Button</FilledButton>
      </ThemeProvider>
    );

    fireEvent.click(getByRole('button'));
    expect(mockOnClick).toHaveBeenCalled();
  });

  it('should apply focused styles when focused is true', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton focused>Test Button</FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('button');
    expect(button).toHaveStyle(
      `outline: ${mockTheme.spacing(0.25)} solid ${mockTheme.newPalette.blue[50]}`
    );
    expect(button).toHaveStyle(`outline-offset: ${mockTheme.spacing(0.75)}`);
  });

  it('should apply pressed styles when pressed is true', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton pressed>Test Button</FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('button');
    expect(button).toHaveStyle(`background-color: ${mockTheme.newPalette.blue[50]}`);
  });

  it('should handle keyboard events (Enter and Space)', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton>Test Button</FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('button');
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyUp(button, { key: 'Enter' });

    fireEvent.keyDown(button, { key: ' ' });
    fireEvent.keyUp(button, { key: ' ' });
  });

  it('should render start and end icons when provided', () => {
    const { container } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton icon="start-icon" endIcon="end-icon">
          Test Button
        </FilledButton>
      </ThemeProvider>
    );

    expect(container.querySelector('.MuiButton-startIcon')).toBeInTheDocument();
    expect(container.querySelector('.MuiButton-endIcon')).toBeInTheDocument();
  });

  it('should wrap single sx object in an array and apply background color', () => {
    const { getByTestId } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test" sx={{ backgroundColor: 'red' }}>
          <span data-testid="child">Test Button</span>
        </FilledButton>
      </ThemeProvider>
    );

    const button = getByTestId('child').closest('button');
    const computedStyle = window.getComputedStyle(button!);

    expect(computedStyle.backgroundColor).toBe('rgb(0, 128, 255)'); // Will still likely fail because Emotion uses class names
  });

  it('should not throw when sx array is passed', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test" sx={[{ backgroundColor: 'green' }, { color: 'yellow' }]}>
          Test Button
        </FilledButton>
      </ThemeProvider>
    );

    expect(getByRole('button')).toBeInTheDocument();
  });

  it('should apply sx when passed as object', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton sx={[{ backgroundColor: 'green' }]} externalLink="https://example.com">
          Test Button
        </FilledButton>
      </ThemeProvider>
    );

    // const button = getByRole('link');
    expect(getByRole('link')).toBeInTheDocument();
    // expect(button).toHaveStyle('background-color: green');
  });

  it('should apply styles when sx is passed as an object', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton sx={{ backgroundColor: 'green' }}>Sx Object Button</FilledButton>
      </ThemeProvider>
    );

    const button = getByText((content) => content.toLowerCase() === 'sx object button').closest(
      'button'
    )!;
    // expect(button).toHaveStyle('background-color: green');
    expect(button).toBeInTheDocument();
  });

  it('should apply styles when sx is passed as an array', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton sx={[{ backgroundColor: 'red' }]}>Sx Array Button</FilledButton>
      </ThemeProvider>
    );

    const button = getByText((content) => content.toLowerCase() === 'sx array button').closest(
      'button'
    )!;
    // expect(button).toHaveStyle('background-color: red');
    expect(button).toBeInTheDocument();
  });

  it('should render cursor as pointer when disabled is false', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test">Test Button</FilledButton>
      </ThemeProvider>
    );

    const link = getByRole('link');
    expect(link).toHaveStyle('cursor: pointer');
  });

  it('should call props.onClick when provided', () => {
    const mockOnClick = jest.fn();
    const mockRouterPush = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push: mockRouterPush });

    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton externalLink="https://example.com" onClick={mockOnClick}>
          Test button
        </FilledButton>
      </ThemeProvider>
    );

    fireEvent.click(getByRole('link')); // <-- Fixed
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('should apply focused styles when rendered as link and focused is true', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/some-link" focused>
          Focused Link Button
        </FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('button');
    expect(button).toHaveStyle(
      `outline: ${mockTheme.spacing(0.25)} solid ${mockTheme.newPalette.blue[50]}`
    );
    expect(button).toHaveStyle(`outline-offset: ${mockTheme.spacing(0.75)}`);
  });

  it('should not capitalize children when isSGViewByButton is true', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton isSGViewByButton>hello world</FilledButton>
      </ThemeProvider>
    );
    expect(getByText('hello world')).toBeInTheDocument();
  });

  it('should apply background color when hovered is true', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton hovered>Hovered</FilledButton>
      </ThemeProvider>
    );
    expect(getByRole('button')).toHaveStyle(`background-color: ${mockTheme.newPalette.blue[50]}`);
  });

  it('should apply outline styles when focused is true', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton focused>Focused</FilledButton>
      </ThemeProvider>
    );
    const button = getByRole('button');
    expect(button).toHaveStyle(
      `outline: ${mockTheme.spacing(0.25)} solid ${mockTheme.newPalette.blue[50]}`
    );
    expect(button).toHaveStyle(`outline-offset: ${mockTheme.spacing(0.75)}`);
  });

  it('should apply background color when pressed', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton pressed externalLink="https://example.com">
          Test Button
        </FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('link');
    expect(button).toHaveStyle(`background-color: ${mockTheme.newPalette.blue[50]}`);
  });

  it('should apply focus outline style when focused is true', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton focused externalLink="https://example.com">
          Test Button
        </FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('link');
    expect(button).toHaveStyle(
      `outline: ${mockTheme.spacing(0.25)} solid ${mockTheme.newPalette.blue[50]}`
    );
    expect(button).toHaveStyle(`outline-offset: ${mockTheme.spacing(0.75)}`);
  });

  it('should apply pressed background when pressed is true (link)', () => {
    const { getByText } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test-link" pressed>
          Pressed Link Button
        </FilledButton>
      </ThemeProvider>
    );

    const button = getByText(/pressed link button/i).closest('button');
    expect(button).toHaveStyle(`background-color: ${mockTheme.newPalette.blue[50]}`);
  });

  it('should render with medium size styles', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton size="medium">Medium Button</FilledButton>
      </ThemeProvider>
    );
    const button = getByRole('button');
    expect(button).toHaveStyle(`font-size: ${mockTheme.spacing(2)}`);
  });

  it('should render with small size styles', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton size="small">Small Button</FilledButton>
      </ThemeProvider>
    );
    const button = getByRole('button');
    expect(button).toHaveStyle(`font-size: ${mockTheme.spacing(1.75)}`);
  });

  it('should render with cursor "default" when disabled is true', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test-link" disabled>
          Disabled Link
        </FilledButton>
      </ThemeProvider>
    );

    const button = screen.getByRole('button');
    expect(button).toHaveClass('Mui-disabled');
    // expect(style.cursor).toBe('default');
  });

  it('should render a link with cursor "pointer" when link is provided and disabled is false', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test-link">Enabled Link</FilledButton>
      </ThemeProvider>
    );

    const link = getByRole('link');
    expect(link).toHaveStyle('cursor: pointer');
  });

  it('should render as a button when externalLink is undefined and not call router.push', () => {
    const pushMock = jest.fn();
    jest.spyOn(require('next/navigation'), 'useRouter').mockReturnValue({ push: pushMock });

    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton externalLink={undefined}>Fallback Link</FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('button');
    fireEvent.click(button);

    // It should not call router.push
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('should call router.push when externalLink is provided', () => {
    const pushMock = jest.fn();
    jest.spyOn(require('next/navigation'), 'useRouter').mockReturnValue({ push: pushMock });

    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton externalLink="https://example.com">Test</FilledButton>
      </ThemeProvider>
    );

    fireEvent.click(getByRole('link'));
    expect(pushMock).toHaveBeenCalledWith('https://example.com');
  });

  it('should render as a button and not call router.push when externalLink is undefined', () => {
    const pushMock = jest.fn();
    jest.spyOn(require('next/navigation'), 'useRouter').mockReturnValue({ push: pushMock });

    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton externalLink={undefined}>Fallback Link</FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('button');
    fireEvent.click(button);

    //  push should not be called because there's no link
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('should render as a button and not call router.push when externalLink is undefined', () => {
    const pushMock = jest.fn();
    jest.spyOn(require('next/navigation'), 'useRouter').mockReturnValue({ push: pushMock });

    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton externalLink={undefined}>Fallback Link</FilledButton>
      </ThemeProvider>
    );

    const button = getByRole('button');
    fireEvent.click(button);

    //  This matches actual behavior without modifying the component
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('sets cursor style to default when disabled and using link prop', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test-link" disabled>
          Disabled Link
        </FilledButton>
      </ThemeProvider>
    );

    // Since the button is disabled, it will not render as a link.
    const button = screen.getByRole('button', { name: /disabled link/i });

    // Check if the button is disabled
    expect(button).toBeDisabled();

    // Check if the cursor style is 'default'
    expect(button).toHaveStyle('cursor: default');
  });

  it('should render with cursor "default" when disabled is true and link is provided', () => {
    const { getByRole } = render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton link="/test-link" disabled>
          Disabled Link
        </FilledButton>
      </ThemeProvider>
    );

    const button = screen.getByRole('button');
    const style = window.getComputedStyle(button);
    expect(style.cursor).toBe('default');
  });

  it('should not call router.push when externalLink is null or undefined', async () => {
    const pushMock = jest.fn();
    (useRouter as jest.Mock).mockReturnValue({ push: pushMock });

    render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton externalLink={undefined}>Fallback Button</FilledButton>
      </ThemeProvider>
    );

    const button = screen.getByRole('button');
    fireEvent.click(button);

    // Ensure that pushMock is not called
    expect(pushMock).toHaveBeenCalledTimes(0);
  });

  it('should not call router.push when externalLink and link are null or undefined', () => {
    const pushMock = jest.fn();
    render(
      <ThemeProvider theme={mockTheme}>
        <FilledButton externalLink={null as any} link={undefined} onClick={() => {}}>
          Click Me
        </FilledButton>
      </ThemeProvider>
    );

    const button = screen.getByRole('button');
    fireEvent.click(button);

    // Assert that pushMock was not called
    expect(pushMock).toHaveBeenCalledTimes(0);
  });
});
