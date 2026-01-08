import { render as rtlRender, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { ThemeProvider } from '@mui/material';
import AddCategoryListModalTitle from 'src/stories/components/AddCategoryListModal/AddCategoryListModalTitle';
import '@testing-library/jest-dom';
import { getTheme } from 'src/theme';
import useSettings from 'src/hooks/useSettings';

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(),
}));

(useSettings as jest.Mock).mockReturnValue({
  themeMode: 'light', // Ensure this exists
  themeDirection: 'ltr', // Ensure this exists
});

const theme = getTheme();
const mockCloseModal = jest.fn();
const mockTooltip = {
  tooltipTitle: 'Tooltip Title',
  tooltipText: 'This is a tooltip description.',
};

// Reset mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
  cleanup();
  (useSettings as jest.Mock).mockReturnValue({
    themeMode: 'light',
    themeDirection: 'ltr',
  });
});

// Custom render function
function render(ui: React.ReactElement) {
  return rtlRender(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

describe('AddCategoryListModalTitle Component', () => {
  it('renders title correctly', () => {
    render(<AddCategoryListModalTitle title="Category Title" tooltip={mockTooltip} />);
    expect(screen.getByText('Category Title')).toBeInTheDocument();
  });

  // Fix: Ensure tooltip appears when hovered
  it('renders tooltip with correct content on hover', async () => {
    render(<AddCategoryListModalTitle title="Category Title" tooltip={mockTooltip} />);
    const tooltipTrigger = screen.getByTestId('tooltip-trigger');
    fireEvent.mouseOver(tooltipTrigger);

    await waitFor(() => {
      expect(screen.getByText('Tooltip Title')).toBeInTheDocument();
    });

    // Check if tooltip disappears after hover out
    fireEvent.mouseOut(tooltipTrigger);
    await waitFor(() => {
      expect(screen.queryByText('Tooltip Title')).not.toBeInTheDocument();
    });
  });

  // Fix: Test different icon conditions
  it('renders custom icon when provided', () => {
    render(
      <AddCategoryListModalTitle title="Category Title" tooltip={mockTooltip} icon="Custom Icon" />
    );
    expect(screen.getByText('Custom Icon')).toBeInTheDocument();
  });

  it('renders default help icon when icon is null', () => {
    render(<AddCategoryListModalTitle title="Category Title" tooltip={mockTooltip} icon={null} />);
    expect(screen.getByTestId('tooltip-trigger')).toBeInTheDocument();
  });

  it('renders default help icon when icon is undefined', () => {
    render(<AddCategoryListModalTitle title="Category Title" tooltip={mockTooltip} />);
    expect(screen.getByTestId('tooltip-trigger')).toBeInTheDocument();
  });

  // Fix: Close button test (fix double call issue)
  it('calls closeModal when close button is clicked', () => {
    render(
      <AddCategoryListModalTitle
        title="Category Title"
        tooltip={mockTooltip}
        closeModal={mockCloseModal}
      />
    );

    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);

    expect(mockCloseModal).toHaveBeenCalledTimes(1); // This should be 1 now
  });

  // Check if close button has an accessible label
  it('has aria-label for close button', () => {
    render(
      <AddCategoryListModalTitle
        title="Category Title"
        tooltip={mockTooltip}
        closeModal={mockCloseModal}
      />
    );

    const closeButton = screen.getByRole('button', { name: /close/i });
    expect(closeButton).toHaveAttribute('aria-label', 'close');
  });
});
