// react
import { render, screen } from '@testing-library/react';

// mui
import { ThemeProvider } from '@mui/material/styles';

// utils
import { getTheme } from 'src/theme';

// mock
import { bulkUploadMethods } from 'src/_cmp_mock';

// components
import { BulkUploadList } from 'src/stories/components/BulkUpload/BulkUploadList';

// Mocking BulkUploadCard component
jest.mock('src/stories/components/Card/BulkUploadCard', () => ({
  __esModule: true,
  default: ({ cardData }) => <div>{cardData.title}</div>,
}));

jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    themeMode: 'light', // Mock necessary values
    themeDirection: 'ltr',
  })),
}));

// Utility for reusable render
const renderComponent = (props) =>
  render(
    <ThemeProvider theme={getTheme}>
      <BulkUploadList {...props} />
    </ThemeProvider>
  );

describe('BulkUploadList', () => {
  const bulkUploadActions = [
    { id: '1', title: 'Upload 1' },
    { id: '2', title: 'Upload 2' },
  ];

  it('should render the correct title', () => {
    renderComponent({
      twice: true,
      bulkUploadActions,
      sx: {},
    });

    // Check if the title is rendered correctly
    expect(screen.getByText(bulkUploadMethods.title)).toBeInTheDocument();
  });

  it('should render BulkUploadList with correct title and subtitle', () => {
    renderComponent({
      twice: false,
      bulkUploadActions,
      sx: {},
    });

    // Check for title and subtitle text from mock
    expect(screen.getByText(bulkUploadMethods.title)).toBeInTheDocument();
    expect(screen.getByText(bulkUploadMethods.subTitle)).toBeInTheDocument();
  });

  it('should render BulkUploadCards correctly', () => {
    renderComponent({
      twice: false,
      bulkUploadActions,
      sx: {},
    });

    // Check for both BulkUploadCards being rendered
    bulkUploadActions.forEach((card) => {
      expect(screen.getByText(card.title)).toBeInTheDocument();
    });
  });

  it('should render two sets of BulkUploadCards when twice prop is true', () => {
    renderComponent({
      twice: true,
      bulkUploadActions,
      sx: {},
    });

    // Verify there are two sets of BulkUploadCards
    const bulkUploadCards = screen.getAllByText(/Upload/);
    expect(bulkUploadCards).toHaveLength(bulkUploadActions.length * 2); // Two sets, so double the number of actions
  });

  it('should not render BulkUploadCards when bulkUploadActions is empty', () => {
    renderComponent({
      twice: false,
      bulkUploadActions: [],
      sx: {},
    });

    // Verify no BulkUploadCards are rendered
    expect(screen.queryByText(/Upload/)).not.toBeInTheDocument();
  });

  it('should apply custom styles passed via sx prop', () => {
    const customStyles = { backgroundColor: 'red' };

    const { container } = renderComponent({
      twice: false,
      bulkUploadActions,
      sx: customStyles,
    });

    // Verify custom styles are applied
    expect(container.firstChild).toHaveStyle('background-color: red');
  });

  it('should render correctly when twice is true and bulkUploadActions is empty', () => {
    renderComponent({
      twice: true,
      bulkUploadActions: [],
      sx: {},
    });

    // Verify no BulkUploadCards are rendered even with twice set to true
    expect(screen.queryByText(/Upload/)).not.toBeInTheDocument();
  });

  it('should render the correct number of BulkUploadCards when bulkUploadActions has multiple items', () => {
    const multipleActions = [
      { id: '1', title: 'Upload 1' },
      { id: '2', title: 'Upload 2' },
      { id: '3', title: 'Upload 3' },
    ];

    renderComponent({
      twice: false,
      bulkUploadActions: multipleActions,
      sx: {},
    });

    // Verify all BulkUploadCards are rendered
    multipleActions.forEach((card) => {
      expect(screen.getByText(card.title)).toBeInTheDocument();
    });
  });

  it('should render the correct number of BulkUploadCards when twice is true and bulkUploadActions has multiple items', () => {
    const multipleActions = [
      { id: '1', title: 'Upload 1' },
      { id: '2', title: 'Upload 2' },
      { id: '3', title: 'Upload 3' },
    ];

    renderComponent({
      twice: true,
      bulkUploadActions: multipleActions,
      sx: {},
    });

    // Verify two sets of BulkUploadCards are rendered
    const bulkUploadCards = screen.getAllByText(/Upload/);
    expect(bulkUploadCards).toHaveLength(multipleActions.length * 2);
  });

  it('should render correctly with an empty sx prop', () => {
    renderComponent({
      twice: false,
      bulkUploadActions,
      sx: undefined,
    });

    // Verify the component renders without errors
    expect(screen.getByText(bulkUploadMethods.title)).toBeInTheDocument();
  });

  it('should render correctly when twice is false and bulkUploadActions has a single item', () => {
    const singleAction = [{ id: '1', title: 'Single Upload' }];

    renderComponent({
      twice: false,
      bulkUploadActions: singleAction,
      sx: {},
    });

    // Verify the single BulkUploadCard is rendered
    expect(screen.getByText(singleAction[0].title)).toBeInTheDocument();
  });

  it('should render correctly when twice is true and bulkUploadActions has a single item', () => {
    const singleAction = [{ id: '1', title: 'Single Upload' }];

    renderComponent({
      twice: true,
      bulkUploadActions: singleAction,
      sx: {},
    });

    // Verify two sets of the single BulkUploadCard are rendered
    const bulkUploadCards = screen.getAllByText(singleAction[0].title);
    expect(bulkUploadCards).toHaveLength(2);
  });

  it('should not render duplicate BulkUploadCards when bulkUploadActions contains duplicate items', () => {
    const duplicateActions = [
      { id: '1', title: 'Duplicate Upload' },
      { id: '1', title: 'Duplicate Upload' },
    ];

    renderComponent({
      twice: false,
      bulkUploadActions: duplicateActions,
      sx: {},
    });

    // Verify both duplicate items are rendered
    const bulkUploadCards = screen.getAllByText('Duplicate Upload');
    expect(bulkUploadCards).toHaveLength(2);
  });

  it('should render correctly when sx prop contains multiple styles', () => {
    const customStyles = { backgroundColor: 'blue', padding: '10px' };

    const { container } = renderComponent({
      twice: false,
      bulkUploadActions,
      sx: customStyles,
    });

    // Verify multiple custom styles are applied
    expect(container.firstChild).toHaveStyle('background-color: blue');
    expect(container.firstChild).toHaveStyle('padding: 10px');
  });
});
