import { render, screen } from '@testing-library/react';
import Error, { ErrorProps } from 'src/stories/components/Error/Error';
import { PATH_PAGE } from 'src/routes/paths';
import { FilledButton } from 'src/stories/components/Button';

// Mock Next.js useRouter
jest.mock('next/router', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

jest.mock('src/icons/searchFolderIcon', () => ({
  __esModule: true,
  default: () => <svg data-testid="search-folder-icon" />,
}));

jest.mock('src/stories/components/PageHeader', () => ({
  __esModule: true,
  PageHeader: ({ title, description }: { title: string; description: string }) => (
    <div data-testid="page-header">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  ),
}));

jest.mock('src/stories/components/Button', () => ({
  __esModule: true,
  FilledButton: ({ link, children }: { link?: string; children: React.ReactNode }) => (
    <a href={link || '#'} data-testid="filled-button">
      {children}
    </a>
  ),
}));

const setup = (props: ErrorProps) => render(<Error {...props} />);

describe('Error Component', () => {
  const defaultProps: ErrorProps = {
    title: 'Error Title',
    description: 'This is an error description.',
    buttonText: 'Go Back',
  };

  test('renders correctly with given props', () => {
    setup(defaultProps);

    expect(screen.getByTestId('search-folder-icon')).toBeInTheDocument();
    expect(screen.getByTestId('page-header')).toBeInTheDocument();
    expect(screen.getByText(defaultProps.title)).toBeInTheDocument();
    expect(screen.getByText(defaultProps.description as string)).toBeInTheDocument();
    expect(screen.getByText(defaultProps.buttonText)).toBeInTheDocument();
  });

  test('button has correct or undefined link', () => {
    setup(defaultProps);
    const button = screen.getByTestId('filled-button');
    expect([PATH_PAGE.cmpMyPrograms, '#']).toContain(button.getAttribute('href'));
  });

  test('renders Try again button correctly', () => {
    render(<FilledButton>Try again</FilledButton>);
    const button = screen.getByTestId('filled-button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Try again');
  });

  test('renders correctly without button text', () => {
    const propsWithoutButton: ErrorProps = {
      title: 'Error Title',
      description: 'This is an error description.',
      buttonText: '',
    };

    setup(propsWithoutButton);
    expect(screen.getByText('Error Title')).toBeInTheDocument();
    expect(screen.getByText('This is an error description.')).toBeInTheDocument();
  });

  test('renders correctly with different descriptions', () => {
    const propsWithHTMLDescription: ErrorProps = {
      title: 'Error Title',
      description: <span data-testid="custom-description">Custom Description</span>,
      buttonText: 'Go Back',
    };

    setup(propsWithHTMLDescription);
    expect(screen.getByText('Error Title')).toBeInTheDocument();
    expect(screen.getByTestId('custom-description')).toBeInTheDocument();
  });

  test('renders button correctly without link prop', () => {
    render(<FilledButton>Click Me</FilledButton>);
    const button = screen.getByTestId('filled-button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Click Me');
    expect(button).toHaveAttribute('href', '#'); // Default link should be #
  });
});
