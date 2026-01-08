import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import EmailDraft from './EmailDraft'; // Adjust the path according to your structure
import { emailDraftData } from 'src/_cmp_static'; // Mock this as shown below
import { useRouter } from 'next/router'; // Import useRouter
import useSettings from 'src/hooks/useSettings';
import { initialState } from 'src/contexts/SettingsContext';
import { getTheme } from 'src/theme';

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true, // if using ESModules
  default: jest.fn(),
}));
(useSettings as jest.Mock).mockReturnValue(initialState);

// Mocking emailDraftData
jest.mock('src/_cmp_static', () => ({
  emailDraftData: {
    generateButtonPrompt: 'Generated Prompt',
    generateButtonText: 'Generate Prompt',
    actionButtonText: 'Send Email',
  },
}));
jest.mock('src/_cmp_static', () => ({
  emailDraftData: {
    generateButtonPrompt: 'Generated Prompt',
    generateButtonText: '', // Falsy for this specific test
    actionButtonText: 'Send Email',
  },
}));

jest.mock('src/_cmp_static', () => ({
  emailDraftData: {
    generateButtonPrompt: '',
    generateButtonText: 'Generate Prompt',
    actionButtonText: 'Send Email',
  },
}));

jest.mock('src/stories/components/Button', () => ({
  FilledButton: ({
    externalLink,
    children,
  }: {
    externalLink: string;
    children: React.ReactNode;
  }) => {
    return <a href={externalLink}>{children}</a>;
  },
}));

jest.mock('next/router', () => ({
  useRouter: jest.fn().mockReturnValue({
    push: jest.fn(),
    query: {},
    pathname: '/mock-path',
  }),
}));

jest.mock('src/stories/components/Button', () => ({
  FilledButton: ({
    externalLink,
    onClick,
    children,
  }: {
    externalLink?: string;
    onClick?: () => void;
    children: React.ReactNode;
  }) => {
    if (externalLink) {
      return <a href={externalLink}>{children}</a>; // Render as a link
    }
    return <button onClick={onClick}>{children}</button>; // Render as a button
  },
}));

// Getting the theme
const theme = getTheme();

// Render helper with ThemeProvider
const renderWithTheme = (ui: React.ReactElement) => {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
};
let originalEmailDraftData;

beforeEach(() => {
  originalEmailDraftData = { ...emailDraftData }; // Clone the original object
});

afterEach(() => {
  Object.assign(emailDraftData, originalEmailDraftData); // Restore original values
});

describe('EmailDraft Component', () => {
  const onClickMock = jest.fn();

  // Set up the mock router before each test
  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
      query: {},
      pathname: '/mock-path', // Adjust this if needed
    });

    jest.clearAllMocks();
  });

  it('should not render when email prop is not provided', () => {
    const { container } = renderWithTheme(<EmailDraft />);
    expect(container.firstChild).toBeNull();
  });

  it('should not render when email prop is empty', () => {
    const { container } = renderWithTheme(<EmailDraft email="" />);
    expect(container.firstChild).toBeNull();
  });

  it('should render email content when email prop is provided', () => {
    const email = 'This is a test email draft.';
    renderWithTheme(<EmailDraft email={email} />);
    expect(screen.getByText(`“${email}“`)).toBeInTheDocument();
  });

  it('should call onClick with the correct prompt when "Generate Prompt" button is clicked', () => {
    const email = 'This is a test email draft.';
    renderWithTheme(<EmailDraft email={email} onClick={onClickMock} />);
    const button = screen.getByText(emailDraftData.generateButtonText);
    fireEvent.click(button);
    expect(onClickMock).toHaveBeenCalledWith(emailDraftData.generateButtonPrompt);
  });

  it('should render "Send Email" button with a valid mailto link', () => {
    const email = 'This is a test email draft.';
    renderWithTheme(<EmailDraft email={email} />);
    // Use more specific query
    const link = screen.getByRole('link', { name: emailDraftData.actionButtonText });
    expect(link).toHaveAttribute('href', `mailto:?body=${encodeURIComponent(email)}`);
  });

  it('should render "Send Email" button and handle click', () => {
    const email = 'This is a test email draft.';
    renderWithTheme(<EmailDraft email={email} />);

    // Locate the "Send Email" element as a link
    const link = screen.getByRole('link', { name: emailDraftData.actionButtonText });

    // Assert that the "Send Email" element is rendered correctly
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', `mailto:?body=${encodeURIComponent(email)}`);
  });

  it('should handle onClick gracefully when onClick is not provided', () => {
    const email = 'This is a test email draft.';
    renderWithTheme(<EmailDraft email={email} />);
    // Simulate "Generate Prompt" button click
    const button = screen.getByText(emailDraftData.generateButtonText);
    fireEvent.click(button);
    // Assert the button is still rendered and the component behaves gracefully
    expect(screen.getByText(emailDraftData.generateButtonText)).toBeInTheDocument();
  });

  it('should not render when email prop is undefined', () => {
    const { container } = renderWithTheme(<EmailDraft email={undefined} />);
    expect(container.firstChild).toBeNull();
  });

  // it('should not call onClick when onClick is not provided', () => {
  //     const email = 'This is a test email draft.';
  //     renderWithTheme(<EmailDraft email={email} />);

  //     // Click the "Generate Prompt" button
  //     const button = screen.getByText(emailDraftData.generateButtonText);
  //     fireEvent.click(button);

  //     // Expect that onClick is not called
  //     expect(onClickMock).not.toHaveBeenCalled();
  // });

  // it('should not render "Generate Prompt" button if generateButtonText is falsy', () => {
  //     // Temporarily modify generateButtonText to be falsy
  //     emailDraftData.generateButtonText = '';

  //     renderWithTheme(<EmailDraft email="This is a test email draft." />);

  //     // Assert that the "Generate Prompt" button is not rendered
  //     expect(screen.queryByText('Generate Prompt')).not.toBeInTheDocument();

  //     // Restore original value after test
  //     emailDraftData.generateButtonText = 'Generate Prompt';
  // });

  // it('should properly encode email body for mailto link with special characters', () => {
  //     const email = 'This is a test email draft with special characters &%$#';
  //     renderWithTheme(<EmailDraft email={email} />);

  //     const link = screen.getByRole('link', { name: emailDraftData.actionButtonText });
  //     const expectedMailtoLink = `mailto:?body=${encodeURIComponent(email)}`;

  //     // Assert that the mailto link is properly encoded
  //     expect(link).toHaveAttribute('href', expectedMailtoLink);
  // });

  // it('should render long email content correctly', () => {
  //     const longEmail = 'This is a long test email draft. '.repeat(10); // Repeating string to make it long
  //     renderWithTheme(<EmailDraft email={longEmail} />);

  //     expect(screen.getByText(`“${longEmail}“`)).toBeInTheDocument();
  // });
});
