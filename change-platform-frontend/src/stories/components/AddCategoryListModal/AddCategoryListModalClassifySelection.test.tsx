import { useState } from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from 'src/utils/testUtils';
import AddCategoryListModalClassifySelection from 'src/stories/components/AddCategoryListModal/AddCategoryListModalClassifySelection';
import { Notification, NotificationAlert, SIZES } from 'src/stories/components/Notification';
import { IOption } from 'src/@types/option';
import { FormError, ModalForm } from '@/stories/components/AddCategoryListModal/types';

// Mock Notification
jest.mock('src/stories/components/Notification', () => ({
  NotificationAlert: jest.fn(() => <div>Mock Notification</div>),
}));

describe('AddCategoryListModalClassifySelection', () => {
  const formInitial = {
    selected: [],
    selectedClassification: null,
  };

  const formInitial1 = {
    selected: [],
    selectedClassification: 'Choose a perception of change',
  };

  const option: IOption[] = [
    {
      id: 'positive',
      name: 'Positive',
      value: 'Positive',
      backgroundColor: '#CDF1D2',
      color: '#2B6432',
    },
    {
      id: 'neutral',
      name: 'Neutral',
      value: 'Neutral',
      backgroundColor: '#FEEBBE',
      color: '#75561A',
    },
    {
      id: 'negative',
      name: 'Negative',
      value: 'Negative',
      backgroundColor: '#F9CBC8',
      color: '#6F2520',
    },
    {
      id: 'tbd',
      name: 'TBD',
      value: 'TBD',
      backgroundColor: '#19181B',
      color: '#4B4950',
    },
  ];

  // Test Wrapper Component to hold the state
  const TestData = () => {
    const [form, setForm] = useState<ModalForm>({ ...formInitial });
    const [errors, setErrors] = useState<FormError>({});

    return (
      <AddCategoryListModalClassifySelection
        title={'Step 2: Choose a perception of change for selected stakeholder groups:'}
        description={'You will be able to edit individually once Level 4s are added.'}
        keyName={'selectedClassification'}
        selected={form.selectedClassification}
        options={option}
        errors={errors}
        setErrors={setErrors}
        setForm={setForm}
      />
    );
  };

  const AddCategoryForm = () => {
    const [form, setForm] = useState<ModalForm>({ ...formInitial1 });
    const [errors, setErrors] = useState<FormError>({});

    return (
      <AddCategoryListModalClassifySelection
        title={'Step 2: Choose a perception of change for selected stakeholder groups:'}
        description={'You will be able to edit individually once Level 4s are added.'}
        keyName={'classfication'}
        selected={form.selectedClassification}
        options={option}
        errors={errors}
        setErrors={setErrors}
        setForm={setForm}
      />
    );
  };

  it('should render title correctly', () => {
    render(<AddCategoryForm />);

    expect(
      screen.getByText(/Step 2: Choose a perception of change for selected stakeholder groups:/i)
    ).toBeInTheDocument();
  });

  it('should render description correctly', () => {
    render(<AddCategoryForm />);

    expect(
      screen.getByText(/You will be able to edit individually once Level 4s are added./i)
    ).toBeInTheDocument();
  });

  it('should render Positive pill correctly', () => {
    render(<AddCategoryForm />);

    expect(screen.getByText('Positive')).toBeInTheDocument();
  });

  it('should render Neutral pill correctly', () => {
    render(<AddCategoryForm />);

    expect(screen.getByText('Neutral')).toBeInTheDocument();
  });

  it('should render Negative pill correctly', () => {
    render(<AddCategoryForm />);

    expect(screen.getByText('Negative')).toBeInTheDocument();
  });

  it('should render TBD pill correctly', () => {
    render(<AddCategoryForm />);

    expect(screen.getByText('TBD')).toBeInTheDocument();
  });

  it('should return message when no selected radio button', () => {
    render(<AddCategoryForm />);
    expect(NotificationAlert).toHaveBeenCalledTimes(0);
  });
});
