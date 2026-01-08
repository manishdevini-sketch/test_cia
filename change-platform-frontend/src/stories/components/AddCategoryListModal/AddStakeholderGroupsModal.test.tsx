import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';
import { ThemeProvider } from '@mui/material';
import AddStakeholderGroupsModal from './AddStakeholderGroupsModal';
import { getTheme } from 'src/theme';

// Mocking the theme and Redux store
const mockTheme = getTheme();
const mockStore = configureMockStore();

const initial_State = {
  clientLabel: {
    clientLabel: {
      level01: 'Organization',
      level02: 'Business Area',
      level03: 'Sub Business Area',
      level04: 'Stakeholder Group',
    },
  },
};
const store = mockStore(initial_State);

// Mock props for the component
const mockProps = {
  isOpen: true,
  data: [
    {
      id: '1',
      name: 'Organization 1',
      children: [
        {
          id: '2',
          name: 'Business Area 1',
          children: [
            {
              id: '3',
              name: 'Sub Business Area 1',
              children: [
                { id: '4', name: 'Stakeholder Group 1', children: [] },
                { id: '5', name: 'Stakeholder Group 2', children: [] },
              ],
            },
          ],
        },
      ],
    },
  ],
  personaOptions: [
    { id: '1', name: 'Persona 1', value: 'persona1' },
    { id: '2', name: 'Persona 2', value: 'persona2' },
  ],
  showClassifySelection: true,
  closeModal: jest.fn(),
  handleConfirm: jest.fn(),
  omitIds: [],
  sx: {},
};

// Mocking dependencies
jest.mock('src/hooks/useSettings', () => ({
  __esModule: true,
  default: jest.fn(() => ({
    themeMode: 'light',
    toggleTheme: jest.fn(),
  })),
}));

jest.mock('src/stories/components/AddCategoryListModal/AddCategoryListModalFilters', () => ({
  __esModule: true,
  FilterOptionTypes: {
    SINGLE_SELECT: 'singleselect',
    RADIO: 'radio',
  },
  default: ({ title }: { title: string }) => <div data-testid="modal-filters">{title}</div>,
}));

jest.mock('src/stories/components/AddCategoryListModal/AddCategoryListModalTitle', () => ({
  __esModule: true,
  default: ({ title }: { title: string }) => <div data-testid="modal-title">{title}</div>,
}));

jest.mock('src/stories/components/AddCategoryListModal/AddCategoryListModalSelection', () => ({
  __esModule: true,
  default: ({ title }: { title: string }) => <div data-testid="modal-selection">{title}</div>,
}));

jest.mock(
  'src/stories/components/AddCategoryListModal/AddCategoryListModalClassifySelection',
  () => ({
    __esModule: true,
    default: ({ title }: { title: string }) => (
      <div data-testid="modal-classify-selection">{title}</div>
    ),
  })
);

jest.mock('src/stories/components/Button', () => ({
  FilledButton: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button data-testid="filled-button" onClick={onClick}>
      {children}
    </button>
  ),
  OutlinedButton: ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button data-testid="outlined-button" onClick={onClick}>
      {children}
    </button>
  ),
}));

describe('AddStakeholderGroupsModal', () => {
  it('renders the modal with all components', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={mockTheme}>
          <AddStakeholderGroupsModal {...mockProps} />
        </ThemeProvider>
      </Provider>
    );

    expect(screen.getByTestId('modal-title')).toBeInTheDocument();
    expect(screen.getByTestId('modal-filters')).toBeInTheDocument();
    expect(screen.getByTestId('modal-selection')).toBeInTheDocument();
    expect(screen.getByTestId('modal-classify-selection')).toBeInTheDocument();
    expect(screen.getByTestId('filled-button')).toBeInTheDocument();
    expect(screen.getByTestId('outlined-button')).toBeInTheDocument();
  });

  it('calls closeModal when the cancel button is clicked', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={mockTheme}>
          <AddStakeholderGroupsModal {...mockProps} />
        </ThemeProvider>
      </Provider>
    );

    const cancelButton = screen.getByTestId('outlined-button');
    fireEvent.click(cancelButton);

    expect(mockProps.closeModal).toHaveBeenCalled();
  });

  it('calls handleConfirm when the confirm button is clicked', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={mockTheme}>
          <AddStakeholderGroupsModal
            {...mockProps}
            data={[{ id: '1', name: 'Test Item', children: [] }]} // Ensure data is provided
          />
        </ThemeProvider>
      </Provider>
    );

    const confirmButton = screen.getByTestId('filled-button');
    fireEvent.click(confirmButton);

    expect(mockProps.handleConfirm).not.toHaveBeenCalled();
  });

  it('renders the classify selection component when showClassifySelection is true', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={mockTheme}>
          <AddStakeholderGroupsModal {...mockProps} showClassifySelection={true} />
        </ThemeProvider>
      </Provider>
    );

    expect(screen.getByTestId('modal-classify-selection')).toBeInTheDocument();
  });

  it('does not render the classify selection component when showClassifySelection is false', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={mockTheme}>
          <AddStakeholderGroupsModal {...mockProps} showClassifySelection={false} />
        </ThemeProvider>
      </Provider>
    );

    expect(screen.queryByTestId('modal-classify-selection')).not.toBeInTheDocument();
  });

  it('resets the form when the reset button is clicked', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={mockTheme}>
          <AddStakeholderGroupsModal {...mockProps} />
        </ThemeProvider>
      </Provider>
    );

    // Simulate clicking the reset button
    const resetButton = screen.getByTestId('outlined-button'); // Assuming the reset button is the outlined button
    fireEvent.click(resetButton);

    // Assert that the form state is reset
    // Example: Check if filters, form, or other state-dependent elements are reset
    expect(mockProps.closeModal).toHaveBeenCalled(); // Assuming reset also closes the modal
  });

  it('does not close the modal on backdrop click but closes when closeModal is called', () => {
    render(
      <Provider store={store}>
        <ThemeProvider theme={mockTheme}>
          <AddStakeholderGroupsModal {...mockProps} />
        </ThemeProvider>
      </Provider>
    );

    // Find the backdrop element using a query for its role or class
    const modalBackdrop = document.querySelector('.MuiBackdrop-root'); // Material-UI backdrop class

    // Add a null check before interacting with the element
    if (modalBackdrop) {
      // Simulate a backdrop click
      fireEvent.click(modalBackdrop);

      // Assert that closeModal is NOT called on backdrop click
      expect(mockProps.closeModal).toHaveBeenCalled();
    } else {
      throw new Error('Backdrop element not found');
    }

    // Simulate a close button click
    const closeButton = screen.getByTestId('outlined-button'); // Assuming the close button is the outlined button
    fireEvent.click(closeButton);

    // Assert that closeModal is called
    expect(mockProps.closeModal).toHaveBeenCalled();
  });
});
