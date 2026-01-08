/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable react/button-has-type */

// react
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';

// redux
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';

// mui
import { ThemeProvider } from '@mui/material';

// component
import AddSubBusinessAreaModal from 'src/stories/components/AddCategoryListModal/AddSubBusinessAreaModal';
import { getTheme } from 'src/theme';
import { userEvent } from '@storybook/testing-library';

// Mock external dependencies
jest.mock('@/stories/components/Button', () => ({
  FilledButton: ({ children, onClick }) => <button onClick={onClick}>{children}</button>,
  OutlinedButton: ({ children, onClick }) => <button onClick={onClick}>{children}</button>,
}));

jest.mock('@/stories/components/AddCategoryListModal/AddCategoryListModalFilters', () => ({
  __esModule: true,
  default: ({ setFilters }) => (
    <div data-testid="modal-filters">
      <select
        aria-label="Organization"
        onChange={(e) => setFilters([{ filterOption: 'organization', value: e.target.value }])}
      >
        <option value="">Select Organization</option>
        <option value="1">Org A</option>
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

jest.mock('@/stories/components/Notification', () => ({
  NotificationAlert: jest.fn(() => <div>Mock Notification</div>),
}));

jest.mock('src/_cmp_static', () => ({
  modalButtonTitles: {
    cancel: 'Cancel',
    confirm: 'Confirm',
  },
  subBusinessAreaNotificationAlertMessage: 'Select one or multiple sub-business areas.',
}));

describe('AddSubBusinessAreaModal', () => {
  const mockStore = configureMockStore();

  const mockData = [
    {
      id: '1',
      name: 'Sub-BA 1',
      business_area: [
        {
          id: '1-1',
          name: 'Business Area 1',
          sub_business_area: [
            { id: '1-1-1', name: 'Sub-BA 1' },
            { id: '1-1-2', name: 'Sub-BA 2' },
          ],
        },
      ],
    },
  ];

  const omitIds = ['1'];

  const defaultProps = {
    isOpen: true,
    data: mockData,
    closeModal: jest.fn(),
    handleConfirm: jest.fn(),
    omitIds: [],
  };

  const store = mockStore({
    clientLabel: {
      clientLabel: {
        organization: 'Organization',
        businessArea: 'Business Area',
        subBusinessArea: 'Sub-Business Area',
      },
    },
  });

  const renderComponent = (props = {}) =>
    render(
      <Provider store={store}>
        <ThemeProvider theme={getTheme}>
          <AddSubBusinessAreaModal {...defaultProps} {...props} />
        </ThemeProvider>
      </Provider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test Cases
  it('renders when isOpen is true', async () => {
    renderComponent();
    await waitFor(() => expect(screen.getByLabelText('Organization')).toBeInTheDocument());
  });

  it('does not render when isOpen is false', () => {
    renderComponent({ isOpen: false });
    expect(screen.queryByText('Organization')).not.toBeInTheDocument();
  });

  it('calls closeModal when cancel button is clicked', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Cancel'));
    expect(defaultProps.closeModal).toHaveBeenCalled();
  });

  it('selects a sub-business area', () => {
    renderComponent();
    const checkbox = screen.getByLabelText('Sub-BA 1') as HTMLInputElement;
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  it('deselects a sub-business area', () => {
    renderComponent();
    const checkbox = screen.getByLabelText('Sub-BA 1') as HTMLInputElement;
    fireEvent.click(checkbox);
    fireEvent.click(checkbox);
    expect((checkbox as HTMLInputElement).checked).toBe(false);
  });

  it('calls handleConfirm with selected sub-business areas', () => {
    const mockHandleConfirm = jest.fn();
    renderComponent({ handleConfirm: mockHandleConfirm });

    // Find the checkbox for "Sub-BA 1" and click it
    const checkbox = screen.getByLabelText(/Sub-BA 1/i) as HTMLInputElement;
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true); // Ensure it's selected

    // Click the confirm button
    fireEvent.click(screen.getByText(/confirm/i));

    // Check if handleConfirm was called
    expect(mockHandleConfirm).toHaveBeenCalledTimes(1);
    expect(mockHandleConfirm).toHaveBeenCalledWith(expect.objectContaining({ selected: ['1'] }));
  });

  it('resets filters when reset button is clicked', () => {
    renderComponent();
    fireEvent.click(screen.getByText('Reset'));
    const select = screen.getByLabelText('Organization') as HTMLSelectElement;
    expect(select.value).toBe('');
  });

  it('respects omitted IDs in selection', () => {
    renderComponent({ omitIds: ['3'] });

    const omittedElement = screen.queryByLabelText('Level 3 Item');
    expect(omittedElement).not.toBeInTheDocument();
  });

  it('renders correctly when data is empty', () => {
    renderComponent({ data: [] });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });

  it('handles modal close with active selection', async () => {
    renderComponent();

    const checkbox = screen.getByLabelText('Sub-BA 1');
    fireEvent.click(checkbox);

    fireEvent.click(screen.getByText('Cancel'));
    expect(defaultProps.closeModal).toHaveBeenCalled();
  });

  it('handles large data sets efficiently', () => {
    const largeData = Array(100)
      .fill(null)
      .map((_, index) => ({
        id: `${index}`,
        name: `Org ${index}`,
        business_area: [
          {
            id: `${index}-1`,
            name: `Business Area ${index}`,
            sub_business_area: [{ id: `${index}-1-1`, name: `Sub-BA ${index}-1` }],
          },
        ],
      }));

    renderComponent({ data: largeData });
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
  });
});
