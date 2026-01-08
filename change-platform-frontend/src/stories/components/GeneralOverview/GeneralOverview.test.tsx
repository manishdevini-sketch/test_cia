/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import GeneralOverview from 'src/stories/components/GeneralOverview/GeneralOverview';

// Mock the MultiElementDivider to isolate test
jest.mock('src/stories/components/MultiElementDivider/MultiElementDivider', () => ({
  MultiElementDivider: (props: any) => (
    <div data-testid="multi-element-divider" {...props}>
      Divider
    </div>
  ),
}));

describe('GeneralOverview', () => {
  it('renders MultiElementDivider and children', () => {
    const mockProps = {
      title: 'Test Title',
      subtitle: 'Test Subtitle',
    };

    render(
      <GeneralOverview {...mockProps}>
        <div data-testid="child">Child Content</div>
      </GeneralOverview>
    );

    // Check if MultiElementDivider renders
    expect(screen.getByTestId('multi-element-divider')).toBeInTheDocument();

    // Check if child content renders
    expect(screen.getByTestId('child')).toHaveTextContent('Child Content');
  });
});
