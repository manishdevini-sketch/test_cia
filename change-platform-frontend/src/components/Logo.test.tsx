import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Logo from './Logo';

jest.mock('next/link', () => {
  // eslint-disable-next-line react/display-name
  return ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  );
});

describe('<Logo />', () => {
  it('renders svg logo (smoke test)', () => {
    const { container } = render(<Logo />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('is wrapped with <Link> when disabledLink is false (default)', () => {
    const { container } = render(<Logo />);
    const anchor = screen.getByRole('link');
    expect(anchor).toHaveAttribute('href', '/');

    const svg = container.querySelector('svg');
    // svg should be inside the anchor element
    expect(anchor).toContainElement(svg as SVGSVGElement);
  });

  it('renders plain logo when disabledLink is true', () => {
    const { container } = render(<Logo disabledLink />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });
});
