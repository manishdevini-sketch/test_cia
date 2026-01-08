import { render, screen } from '@testing-library/react';
import AccentureLogo from '@/stories/components/Logo/AccentureLogo';
import React from 'react';

describe('AccentureLogo component', () => {
  it('renders without crashing', () => {
    render(<AccentureLogo />);
    const image = screen.getByRole('img', { name: /Accenture/i });
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', '/assets/logos/Accenture.svg');
    expect(image).toHaveAttribute('alt', 'Accenture');
  });
  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<AccentureLogo ref={ref} />);
    expect(ref.current).toBeInTheDocument();
    expect(ref.current).toHaveAttribute('alt', 'Accenture');
  });
});
