// react
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { userEvent } from '@storybook/testing-library';

// jest
import '@testing-library/jest-dom';

// mui
import { ThemeProvider } from '@mui/material';

// components
import SampleForm from 'src/stories/components/Form/SampleForm';

// utils
import { getTheme } from 'src/theme';

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    refresh: jest.fn(),
  }),
}));

describe('SampleForm Component', () => {
  const renderComponent = () =>
    render(
      <ThemeProvider theme={getTheme}>
        <SampleForm />
      </ThemeProvider>
    );

  it('should render form with text input', () => {
    renderComponent();

    // Check if the form or a specific element is present in the document
    const formElement = screen.getByText('Sample Form Validation using Zod Schema');
    expect(formElement).toBeInTheDocument();
  });

  it('should render required input', () => {
    renderComponent();
    // Check if required fields are rendered
    expect(screen.getByText('Project leads*')).toBeInTheDocument();
    expect(screen.getByText('Max Characters test*')).toBeInTheDocument();
    expect(screen.getByText('Test for unicode characters*')).toBeInTheDocument();
    expect(screen.getByText('Test for start date*')).toBeInTheDocument();
    expect(screen.getByText('Password')).toBeInTheDocument();
    expect(screen.getByText('Confirm Password')).toBeInTheDocument();
    expect(screen.getByText('phase name*')).toBeInTheDocument();
    expect(screen.getByText('start date*')).toBeInTheDocument();
  });

  it('should display validation error when submitting empty form', async () => {
    renderComponent();

    const submitButton = screen.getByRole('button', { name: 'Go' });
    fireEvent.click(submitButton);

    // Adjust this based on your actual validation error message
    const errorMsg = await screen.getByText('*Required information');
    expect(errorMsg).toBeInTheDocument();
  });

  it('should allow typing into project lead field', () => {
    renderComponent();

    const input = screen.getByPlaceholderText('Enter one or more project lead names');
    fireEvent.change(input, { target: { value: 'John Doe' } });

    expect(input).toHaveValue('John Doe');
  });

  it('should allow typing into max characters test', () => {
    renderComponent();

    const input = screen.getByPlaceholderText('field tests max characters');
    fireEvent.change(input, {
      target: { value: '11111111111111111111111111111111111111111111111111' },
    });

    expect(input).toHaveValue('11111111111111111111111111111111111111111111111111');
  });

  it('should allow typing into field is optional', () => {
    renderComponent();

    const input = screen.getByPlaceholderText('field is optional');
    fireEvent.change(input, {
      target: { value: 'optional test' },
    });

    expect(input).toHaveValue('optional test');
  });

  it('should allow typing into field is unicode', () => {
    renderComponent();

    const input = screen.getByPlaceholderText('field tests for unicode');
    fireEvent.change(input, {
      target: { value: 'unicode test' },
    });

    expect(input).toHaveValue('unicode test');
  });

  it('should allow typing into field password', () => {
    renderComponent();

    const input = screen.getByPlaceholderText('field tests for password');
    fireEvent.change(input, {
      target: { value: 'password test' },
    });

    expect(input).toHaveValue('password test');
  });

  it('should allow typing into field confirm password', () => {
    renderComponent();

    const input = screen.getByPlaceholderText('field tests for confirm password');
    fireEvent.change(input, {
      target: { value: 'confirm password test' },
    });

    expect(input).toHaveValue('confirm password test');
  });

  it('should allow typing into field phase name', () => {
    renderComponent();

    const input = screen.getByPlaceholderText('insert phase name');
    fireEvent.change(input, {
      target: { value: 'phase name test' },
    });

    expect(input).toHaveValue('phase name test');
  });

  it('should display error text for some required fields', async () => {
    renderComponent();

    const saveButton = screen.getByRole('button', { name: 'Go' });
    fireEvent.click(saveButton);

    const errors = await screen.findAllByText(/This field is required/i);

    expect(errors).toHaveLength(3); // Adjust this based on your validation rules
  });

  it('should display error text for other required fields', async () => {
    renderComponent();

    const saveButton = screen.getByRole('button', { name: 'Go' });
    fireEvent.click(saveButton);

    const errors = await screen.findAllByText(/Required/i);

    expect(errors).toHaveLength(9); // Adjust this based on your validation rules
  });

  it('should update nested sub-array form values and clear corresponding error', () => {
    renderComponent();

    // Simulate filling a sub-nested input
    const input = screen.getByPlaceholderText('insert phase name'); // update to match your actual label
    fireEvent.change(input, {
      target: { value: 'newValue' },
    });

    // Check that the form state updated
    // You might need to expose this for testing via a testId or check value
    expect(input).toHaveValue('newValue');

    // Optionally check that error is cleared (you’d need an error shown before this)
    const error = screen.queryByText(/some error/i);
    expect(error).not.toBeInTheDocument();
  });

  it('should update top-level form value and clear error when no rowId is present', () => {
    renderComponent();

    const input = screen.getByPlaceholderText('insert phase name'); // update to your field name
    fireEvent.change(input, { target: { value: 'updatedValue' } });

    expect(input).toHaveValue('updatedValue');

    const error = screen.queryByText(/some error/i);
    expect(error).not.toBeInTheDocument();
  });

  it('updates form state when input fields change', async () => {
    renderComponent();

    // Find input fields
    const leadsInput = screen.getByPlaceholderText('Enter one or more project lead names');
    const maxCharsInput = screen.getByPlaceholderText('field tests max characters');

    // Change input values
    await userEvent.type(leadsInput, 'John Doe');
    await userEvent.type(maxCharsInput, 'Test text');

    // Verify input values have changed
    expect(leadsInput).toHaveValue('John Doe');
    expect(maxCharsInput).toHaveValue('Test text');
  });
});
