import React from 'react';
import { render, screen } from '@testing-library/react';
import { ColorDotFilter } from './ColorDotFilter';
import '@testing-library/jest-dom';

// MUI theme provider
import ThemeProvider from 'src/theme';

jest.mock('src/stories/components/Tooltip', () => ({
    Tooltip: ({ children, title }) => (
        <div data-testid="tooltip" data-title={title}>
            {children}
        </div>
    ),
}));

describe('ColorDotFilter Component', () => {
    const mockOptions = [
        { id: '1', label: 'Urgent', code: '#FF0000', value: 'urgent', tooltip: 'High Priority' },
        { id: '2', label: 'Normal', code: '#00FF00', value: 'normal', tooltip: 'Normal Priority' },
    ];

    const renderComponent = (props = {}) =>
        render(
            <ThemeProvider>
                <ColorDotFilter options={mockOptions} {...props} />
            </ThemeProvider>
        );

    it('renders without crashing', () => {
        renderComponent();
        expect(screen.getByText('Urgent')).toBeInTheDocument();
        expect(screen.getByText('Normal')).toBeInTheDocument();
    });

    it('renders correct number of buttons', () => {
        renderComponent();
        const tooltips = screen.getAllByTestId('tooltip');
        expect(tooltips).toHaveLength(2);
    });

    it('applies background color correctly', () => {
        renderComponent();
        const urgentDot = screen.getByText('Urgent').nextSibling;
        const normalDot = screen.getByText('Normal').nextSibling;

        expect(urgentDot).toHaveStyle('background-color: #FF0000');
        expect(normalDot).toHaveStyle('background-color: #00FF00');
    });

    it('displays correct tooltip titles', () => {
        renderComponent();
        const tooltips = screen.getAllByTestId('tooltip');
        expect(tooltips[0]).toHaveAttribute('data-title', 'High Priority');
        expect(tooltips[1]).toHaveAttribute('data-title', 'Normal Priority');
    });

    it('handles empty options gracefully', () => {
        render(
            <ThemeProvider>
                <ColorDotFilter options={[]} />
            </ThemeProvider>
        );
        expect(screen.queryAllByTestId('tooltip')).toHaveLength(0);
    });

    it('applies custom sx and buttonSx props', () => {
        const sx = { backgroundColor: 'yellow' };
        const buttonSx = { border: '1px solid red' };

        render(
            <ThemeProvider>
                <ColorDotFilter options={mockOptions} sx={sx} buttonSx={buttonSx} />
            </ThemeProvider>
        );

        const buttons = screen.getAllByRole('button');
        buttons.forEach((btn) => {
            expect(btn).toHaveStyle('border: 1px solid red');
        });
    });

    it('renders safely when options is undefined', () => {
        render(
            <ThemeProvider>
                <ColorDotFilter />
            </ThemeProvider>
        );
        expect(screen.queryAllByTestId('tooltip')).toHaveLength(0);
    });

});
