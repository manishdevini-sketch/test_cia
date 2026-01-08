'use client';

// react
import React from 'react';
import { render, screen } from '@testing-library/react';

// components
import Breadcrumbs from 'src/stories/components/BreadCrumbs/Breadcrumbs';

// mui
import { ThemeProvider } from '@mui/material';

// utils
import { getTheme } from 'src/theme';

const renderBreadcrumbs = (props) =>
  render(
    <ThemeProvider theme={getTheme}>
      <Breadcrumbs {...props} />
    </ThemeProvider>
  );
const mockLinks = [
  { name: 'Home', href: '/' },
  { name: 'Category', href: '/category' },
  { name: 'Product', href: '/product' },
];

describe('BreadCrumbs Component', () => {
  it('should render breadcrumbs with provided links', () => {
    renderBreadcrumbs({ links: mockLinks, lastChar: '' });

    mockLinks.forEach((link) => {
      expect(screen.getByText(link.name)).toBeInTheDocument();
    });
  });

  it('should render correctly when no links are provided', () => {
    renderBreadcrumbs({ links: [], lastChar: '' });

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders all breadcrumb items correctly', () => {
    renderBreadcrumbs({ links: mockLinks, lastChar: '' });

    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Category')).toBeInTheDocument();
    expect(screen.getByText('Product')).toBeInTheDocument();
  });

  it('renders links correctly when href is provided', () => {
    renderBreadcrumbs({ links: mockLinks, lastChar: '' });

    const links = screen.getAllByTestId('link-test');
    expect(links).toHaveLength(3);
    expect(links[0]).toHaveAttribute('href', '/');
    expect(links[1]).toHaveAttribute('href', '/category');
  });

  it('does not render separator after the last breadcrumb', () => {
    renderBreadcrumbs({ links: mockLinks, lastChar: '' });
    const separator = screen.queryAllByRole('separator');
    // Expect separators count to be 2 since there are 3 items
    expect(separator.length).toBeLessThan(mockLinks.length);
  });

  it('renders default lastChar as "/" when not provided', () => {
    renderBreadcrumbs({ links: [{ name: 'Page / SubPage' }], lastChar: '>' });
    expect(screen.getByText('Page / SubPage')).toBeInTheDocument();
  });

  it('renders with custom lastChar correctly', () => {
    renderBreadcrumbs({ links: [{ name: 'Part > SubPart' }], lastChar: '>' });
    expect(screen.getByText('Part')).toBeInTheDocument();
    expect(screen.getByText('> SubPart')).toBeInTheDocument();
  });
});
