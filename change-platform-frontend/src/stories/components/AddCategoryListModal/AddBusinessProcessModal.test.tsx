/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/button-has-type */
// react
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';

// redux
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';

// mui
import { ThemeProvider } from '@mui/material';

// component
import AddCategoryListModal from 'src/stories/components/AddCategoryListModal/AddBusinessProcessModal';
import { getTheme } from 'src/theme';

// Mock all external dependencies
jest.mock('@/stories/components/Button', () => ({
  FilledButton: ({ children, onClick }) => <button onClick={onClick}>{children}</button>,
  OutlinedButton: ({ children, onClick }) => <button onClick={onClick}>{children}</button>,
}));

jest.mock('@/stories/components/AddCategoryListModal/AddCategoryListModalFilters', () => ({
  __esModule: true,
  default: ({ setFilters }) => (
    <div data-testid="modal-filters">
      <select
        aria-label="Level 1"
        onChange={(e) => setFilters([{ filterOption: 'level_1', value: e.target.value }])}
      >
        <option value="">Select Level 1</option>
        <option value="1">Level 1 Item</option>
      </select>
      <button onClick={() => setFilters(null)}>Reset</button>
    </div>
  ),
  FilterOptionTypes: {
    SINGLE_SELECT: 'SINGLE_SELECT',
  },
}));

jest.mock('@/stories/components/AddCategoryListModal/AddCategoryListModalSelection', () => ({
  __esModule: true,
  default: ({ options, selected, setForm }) => (
    <div data-testid="modal-selection">
      {options.map((option) => (
        <label key={option.id}>
          <input
            type="checkbox"
            checked={selected.includes(option.id)}
            onChange={() => {
              setForm((prev) => ({
                ...prev,
                selected: selected.includes(option.id)
                  ? selected.filter((id) => id !== option.id)
                  : [...selected, option.id],
              }));
            }}
          />
          {option.name}
        </label>
      ))}
    </div>
  ),
}));

jest.mock('@/stories/components/AddCategoryListModal/AddCategoryListModalTitle', () => ({
  __esModule: true,
  default: ({ title, closeModal }) => (
    <div data-testid="modal-title">
      <h2>{title}</h2>
      {closeModal && <button onClick={closeModal}>×</button>}
    </div>
  ),
}));

// Mock static content
jest.mock('src/_cmp_static', () => ({
  bphFilterTitle: 'Filter Title',
  bphModalTitle: 'Modal Title',
  bphNotificationAlertMessage: 'Select one or multiple sub process',
  bphSelectionTitle: (title) => `Selection: ${title}`,
  bphTooltipText: 'Tooltip Text',
  bphtooltipTitle: 'Tooltip Title',
  modalButtonTitles: {
    cancel: 'Cancel',
    confirm: 'Confirm',
  },
}));

// Mock Notification component
jest.mock('src/stories/components/Notification', () => ({
  NotificationAlert: jest.fn(() => <div>Mock Notification</div>),
}));

describe('AddCategoryListModal', () => {
  const mockStore = configureMockStore();

  // Expanded test data to include multiple items
  const testData = [
    {
      id: '1',
      name: 'Level 1 Item',
      bph2: [
        {
          id: '2',
          name: 'Level 2 Item',
          bph3: [
            {
              id: '3',
              name: 'Level 3 Item',
              filters: [
                { filterKey: 'level_1', filterValue: 'Level 1' },
                { filterKey: 'level_2', filterValue: 'Level 2' },
              ],
            },
            {
              id: '4',
              name: 'Level 3 Item 2',
              filters: [
                { filterKey: 'level_1', filterValue: 'Level 1' },
                { filterKey: 'level_2', filterValue: 'Level 2' },
              ],
            },
          ],
        },
      ],
    },
  ];

  const defaultProps = {
    isOpen: true,
    data: testData,
    closeModal: jest.fn(),
    handleConfirm: jest.fn(),
    omitIds: [],
  };

  const store = mockStore({
    clientLabel: {
      clientLabel: {
        processLevel1: 'Level 1',
        processLevel2: 'Level 2',
        processLevel3: 'Level 3',
      },
    },
  });

  // Setup component render function
  const renderComponent = (props = {}) =>
    render(
      <Provider store={store}>
        <ThemeProvider theme={getTheme}>
          <AddCategoryListModal {...defaultProps} {...props} />
        </ThemeProvider>
      </Provider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test cases
  it('renders when isOpen is true', () => {
    renderComponent();
    expect(screen.getByTestId('modal-title')).toBeInTheDocument();
  });

  it('does not render when isOpen is false', () => {
    renderComponent({ isOpen: false });
    expect(screen.queryByTestId('modal-title')).not.toBeInTheDocument();
  });

  it('calls closeModal when cancel button is clicked', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Cancel'));
    expect(defaultProps.closeModal).toHaveBeenCalled();
  });

  it('shows validation message when confirming without selection', async () => {
    renderComponent();
    fireEvent.click(screen.getByText(/confirm/i));
    expect(await screen.findByText(/select one or multiple sub process/i)).toBeInTheDocument();
  });

  it('calls handleConfirm with selected items', () => {
    renderComponent();
    const checkbox = screen.getByLabelText('Level 3 Item');
    fireEvent.click(checkbox);
    fireEvent.click(screen.getByText(/confirm/i));
    expect(defaultProps.handleConfirm).toHaveBeenCalledWith({
      selected: ['3'],
      selectedClassification: null,
    });
  });

  it('resets filters when reset button is clicked', () => {
    renderComponent();
    const resetButton = screen.getByText('Reset');
    fireEvent.click(resetButton);
    const select = screen.getByLabelText('Level 1');
    expect(select.value).toBe('');
  });

  it('transforms and filters data correctly', () => {
    const customData = [
      {
        id: '1',
        name: 'Custom Level 1',
        bph2: [
          {
            id: '2',
            name: 'Custom Level 2',
            bph3: [],
          },
        ],
      },
    ];

    renderComponent({ data: customData });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });

  it('handles malformed data gracefully', () => {
    const malformedData = [
      {
        id: '1',
        name: 'Malformed',
        // Missing bph2
      },
    ];

    renderComponent({ data: malformedData });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });

  it('handles empty selection state', () => {
    renderComponent();

    const selectionContainer = screen.getByTestId('modal-selection');
    expect(selectionContainer).toBeInTheDocument();

    // Attempt to confirm without selection
    fireEvent.click(screen.getByText(/confirm/i));
    expect(defaultProps.handleConfirm).not.toHaveBeenCalled();
  });

  it('respects omitted IDs in selection', () => {
    const omitIds = ['3'];
    renderComponent({ omitIds });

    const selectionContainer = screen.getByTestId('modal-selection');
    expect(selectionContainer).toBeInTheDocument();
  });

  it('handles modal close with active selection', async () => {
    renderComponent();

    // Wait for modal selection
    const selectionContainer = await screen.findByTestId('modal-selection');
    const checkboxes = within(selectionContainer).getAllByRole('checkbox');

    // Select first checkbox
    fireEvent.click(checkboxes[0]);

    // Close modal
    const closeButton = await screen.findByText('×');
    fireEvent.click(closeButton);

    // Ensure modal close function is called
    expect(defaultProps.closeModal).toHaveBeenCalled();
  });

  it('renders correctly when data is empty', () => {
    renderComponent({ data: [] });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });
  it('deselecting an item removes it from selection', () => {
    renderComponent();

    const checkbox = screen.getByLabelText('Level 3 Item');
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);

    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(false);
  });

  it('calls handleConfirm with multiple selected items', () => {
    renderComponent();

    const checkbox1 = screen.getByLabelText('Level 3 Item');
    const checkbox2 = screen.getByLabelText('Level 3 Item 2');

    fireEvent.click(checkbox1);
    fireEvent.click(checkbox2);
    fireEvent.click(screen.getByText(/confirm/i));

    expect(defaultProps.handleConfirm).toHaveBeenCalledWith({
      selected: ['3', '4'],
      selectedClassification: null,
    });
  });

  it('renders with all items omitted and prevents selection', () => {
    renderComponent({ omitIds: ['3', '4', '5', '6'] });
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('renders correctly with an empty data array', () => {
    renderComponent({ data: [] });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('renders correctly when omitIds is undefined', () => {
    renderComponent({ omitIds: undefined });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });

  it('handles deeply nested malformed data', () => {
    const malformedNestedData = [
      {
        id: '1',
        name: 'Level 1',
        bph2: [
          {
            id: '2',
            name: 'Level 2',
            bph3: null, // Malformed bph3
          },
        ],
      },
    ];
    renderComponent({ data: malformedNestedData });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });

  it('handles data with missing required properties', () => {
    const incompleteData = [
      {
        // Missing id
        name: 'Level 1',
        bph2: [
          {
            id: '2',
            // Missing name
            bph3: [],
          },
        ],
      },
    ];
    renderComponent({ data: incompleteData });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });

  it('handles extremely large data sets efficiently', () => {
    const largeData = Array(100)
      .fill(null)
      .map((_, index) => ({
        id: `${index}`,
        name: `Level 1 Item ${index}`,
        bph2: [
          {
            id: `${index}_2`,
            name: `Level 2 Item ${index}`,
            bph3: [
              {
                id: `${index}_3`,
                name: `Level 3 Item ${index}`,
                filters: [],
              },
            ],
          },
        ],
      }));

    renderComponent({ data: largeData });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });

  it('displays message when trying to confirm without selecting any items', async () => {
    renderComponent();

    const confirmButton = screen.getByText(/confirm/i);

    // Click confirm without selecting anything
    await fireEvent.click(confirmButton);

    // Expect message to appear
    expect(screen.getByText('Select one or multiple sub process')).toBeInTheDocument();

    // Message should disappear after timeout
    await waitFor(
      () => {
        expect(screen.queryByText('Select one or multiple sub process')).not.toBeInTheDocument();
      },
      { timeout: 2500 }
    );
  });

  it('shows validation error when no items are selected', async () => {
    renderComponent();
    const confirmButton = screen.getByText(/confirm/i);

    // Click confirm without selecting anything
    await fireEvent.click(confirmButton);

    // Expect error message to appear
    expect(screen.getByText(/Select one or multiple sub process/i)).toBeInTheDocument();
  });

  it('renders modal when data is present', () => {
    renderComponent({ data: [{ id: 1, name: 'Test' }] });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });

  it('does not allow selection of omitted IDs', () => {
    renderComponent({ omitIds: ['3'] });

    const checkbox = screen.queryByLabelText('Level 3 Item');
    expect(checkbox).not.toBeInTheDocument();
  });

  it('does not call handleConfirm if no items are selected', () => {
    renderComponent();
    fireEvent.click(screen.getByText(/confirm/i));
    expect(defaultProps.handleConfirm).not.toHaveBeenCalled();
  });
});

// Add necessary test setup
beforeAll(() => {
  // Mock window.matchMedia
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
});
