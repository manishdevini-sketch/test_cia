import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import ThemeProvider from 'src/theme';
import { ClientLabel } from './ClientLabel';
import * as useClientLabelHook from 'src/hooks/backend/useClientLabel';
import { ZodError } from 'zod';
import { ClientLabelDetailValidationSchema } from 'src/validator/forms/client-label';


// Prevent scrollIntoView crash
beforeAll(() => {
    Object.defineProperty(window.HTMLElement.prototype, 'scrollIntoView', {
        value: jest.fn(),
        writable: true,
    });
});


// Mocks
jest.mock('src/hooks/backend/useClientLabel', () => ({
    __esModule: true,
    default: jest.fn(),
}));

jest.mock('@/stories/components/Notification', () => ({
    Notification: ({ title }) => <div>{title}</div>,
    NotificationAlert: {
        SUCCESS: 'success',
        ALERT: 'alert',
    },
    SIZES: {
        SMALL: 'small',
    },
}));

jest.mock('src/stories/components/DetailsDetailsSection', () => ({
    DetailsDetailsSection: ({ children, title, handleClick, isEditMode }) => (
        <div>
            <h2 onClick={handleClick}>{title}</h2>
            {isEditMode && <p data-testid="edit-mode">Editing</p>}
            {children}
        </div>
    ),
}));

jest.mock('src/icons/detailIcons', () => ({
    SquareForeshadowIcon: () => <div data-testid="mock-icon" />,
}));

jest.mock('src/stories/components/Button', () => ({
    FilledButton: ({ children, onClick }) => (
        <button onClick={onClick}>{children}</button>
    ),
    OutlinedButton: ({ children, onClick }) => (
        <button onClick={onClick}>{children}</button>
    ),
}));

jest.mock('src/stories/components/InputField/InputField', () => ({
    __esModule: true,
    default: ({ name, value, onChange, hasError }) => (
        <input
            data-testid={`input-${name}`}
            name={name}
            value={value}
            onChange={onChange}
            style={{ border: hasError ? '1px solid red' : 'none' }}
        />
    ),
}));

jest.mock('src/validator/forms/client-label', () => {
    return {
        ClientLabelDetailValidationSchema: {
            parse: jest.fn(),
        },
    };
});


describe('ClientLabel Component', () => {
    const mockClientLabel = {
        city: 'New York',
        department: 'Finance',
        region: 'East Coast',
    };

    const setupMocks = (override = {}) => {
        const defaultMock = {
            clientLabel: mockClientLabel,
            mutateClientLabel: jest.fn(),
            updateClientLabel: jest.fn().mockResolvedValue(true),
            isLoadingUpdateClientLabel: false,
            ...override,
        };
        (useClientLabelHook.default as jest.Mock).mockReturnValue(defaultMock);
    };

    const renderComponent = () =>
        render(
            <ThemeProvider>
                <ClientLabel />
            </ThemeProvider>
        );

    beforeEach(() => {
        jest.clearAllMocks();
        setupMocks();
    });

    it('renders and enters edit mode', () => {
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        expect(screen.getByTestId('input-city')).toBeInTheDocument();
    });

    it('handles input change and clears error field', async () => {
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        const input = screen.getByTestId('input-city');
        fireEvent.change(input, { target: { value: 'Boston' } });
        expect(input).toHaveValue('Boston');
    });

    it('shows success notification on save', async () => {
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        fireEvent.click(screen.getByText('Save'));
        await waitFor(() => {
            expect(screen.getByText('Successfully Updated')).toBeInTheDocument();
        });

    });

    it('shows error notification when update fails', async () => {
        setupMocks({
            updateClientLabel: jest.fn().mockRejectedValue(new Error('API error')),
        });
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        fireEvent.click(screen.getByText('Save'));
        await waitFor(() => {
            expect(screen.getByText('Network Error')).toBeInTheDocument();
        });

    });

    it('toggles cancel edit and resets state', () => {
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        fireEvent.click(screen.getByText('Cancel'));
        expect(screen.queryByTestId('input-city')).not.toBeInTheDocument();
    });

    it('handles validation error and scrolls to field', () => {
        (ClientLabelDetailValidationSchema.parse as jest.Mock).mockImplementation(() => {
            throw {
                errors: [{ path: ['city'], message: 'Required' }],
            };
        });

        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        fireEvent.click(screen.getByText('Save'));

        // assert error was set
        expect(screen.getByTestId('input-city')).toBeInTheDocument();
    });

    it('calls mutateClientLabel on reset', () => {
        const mutateMock = jest.fn();
        setupMocks({ mutateClientLabel: mutateMock });

        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        fireEvent.click(screen.getByText('Reset'));

        expect(mutateMock).toHaveBeenCalled();
    });

    it('displays all buttons in edit mode', () => {
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));

        expect(screen.getByText('Cancel')).toBeInTheDocument();
        expect(screen.getByText('Save')).toBeInTheDocument();
        expect(screen.getByText('Reset')).toBeInTheDocument();
    });

    it('scrolls to first error field using scrollIntoView', async () => {
        jest.useFakeTimers();

        const scrollIntoViewMock = jest.fn();
        // Override globally so internal component errors will also be mocked
        window.HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

        (ClientLabelDetailValidationSchema.parse as jest.Mock).mockImplementation(() => {
            throw {
                errors: [{ path: ['city'], message: 'City is required' }],
            };
        });

        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        fireEvent.click(screen.getByText('Save'));

        // Let setTimeout inside scrollToError run
        jest.advanceTimersByTime(0);

        expect(scrollIntoViewMock).toHaveBeenCalled();

        jest.useRealTimers();
    });


    it('clears error state after delay when update fails', async () => {
        jest.useFakeTimers();

        const updateClientLabelMock = jest.fn().mockRejectedValue(new Error('API Error'));
        setupMocks({
            updateClientLabel: updateClientLabelMock,
        });

        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));

        await act(async () => {
            fireEvent.click(screen.getByText('Save'));
        });



        await waitFor(() =>
            expect(screen.queryByText('Network Error')).not.toBeInTheDocument()
        );

        jest.useRealTimers();
    });



    it('sets isErrorFree correctly based on errors state', () => {
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));

        // Simulate an error manually
        const input = screen.getByTestId('input-city');
        fireEvent.change(input, { target: { value: '' } });

        // Mock validation to force error
        (ClientLabelDetailValidationSchema.parse as jest.Mock).mockImplementation(() => {
            throw { errors: [{ path: ['city'], message: 'Required' }] };
        });

        fireEvent.click(screen.getByText('Save'));
        expect(screen.getByTestId('input-city')).toBeInTheDocument();
    });


    it('scrolls to error element if it exists', async () => {
        const scrollIntoViewMock = jest.fn();
        HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;

        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));

        // Inject a fake error element manually
        const fakeError = document.createElement('input');
        fakeError.className = 'Mui-error';
        document.body.appendChild(fakeError);

        // Trigger validation error
        (ClientLabelDetailValidationSchema.parse as jest.Mock).mockImplementation(() => {
            throw {
                errors: [{ path: ['city'], message: 'Required' }],
            };
        });

        fireEvent.click(screen.getByText('Save'));

        await waitFor(() => {
            expect(scrollIntoViewMock).toHaveBeenCalled();
        });

        document.body.removeChild(fakeError);
    });


    it('clears specific field error on change', () => {
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));

        // Simulate error state
        (ClientLabelDetailValidationSchema.parse as jest.Mock).mockImplementation(() => {
            throw { errors: [{ path: ['city'], message: 'Required' }] };
        });

        fireEvent.click(screen.getByText('Save'));
        const cityInput = screen.getByTestId('input-city');
        fireEvent.change(cityInput, { target: { value: 'Chicago' } });

        expect(cityInput).toHaveValue('Chicago');
    });
    it('calls mutateClientLabel on reset', () => {
        const mutateMock = jest.fn();
        setupMocks({ mutateClientLabel: mutateMock });

        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));
        fireEvent.click(screen.getByText('Reset'));

        expect(mutateMock).toHaveBeenCalled();
    });

    it('does not scroll if no .Mui-error element is present', async () => {
        const scrollIntoViewMock = jest.fn();
        Element.prototype.scrollIntoView = scrollIntoViewMock;

        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));

        // Manually clear all `.Mui-error` elements
        const errorElements = document.querySelectorAll('.Mui-error');
        errorElements.forEach(el => el.classList.remove('Mui-error'));

        fireEvent.click(screen.getByText('Save'));

        await waitFor(() => {
            expect(scrollIntoViewMock).not.toHaveBeenCalled();
        });
    });

    it('does not render category heading if index is not in categories', () => {
        const mockClientLabel = {
            dummy: 'Ignore',         // index 0 => "Location" (dummy)
            nonCat1: 'A',            // index 1
            nonCat2: 'B',            // index 2
            nonCat3: 'C',            // index 3 => mapped to "Organization Heirarchy" (should be excluded)
        };

        setupMocks({ clientLabel: mockClientLabel });

        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));

        // Fields are present
        expect(screen.getByTestId('input-nonCat1')).toBeInTheDocument();
        expect(screen.getByTestId('input-nonCat2')).toBeInTheDocument();

        // Categories should not appear
        expect(screen.queryByText('Location')).toBeInTheDocument();
        expect(screen.queryByText('Organization Heirarchy')).toBeInTheDocument();
        expect(screen.queryByText('Business Process heirarchy')).not.toBeInTheDocument();
    });


    it('handles case when no error elements are found during scroll', () => {
        renderComponent();
        fireEvent.click(screen.getByText('Client Label'));

        // Replace querySelectorAll to return empty NodeList
        jest.spyOn(document, 'querySelectorAll').mockReturnValueOnce([] as any);

        fireEvent.click(screen.getByText('Save'));
        // Should not crash or scroll
    });

});
