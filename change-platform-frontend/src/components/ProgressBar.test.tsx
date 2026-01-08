import React from 'react';
import { render, cleanup } from '@testing-library/react';
import ProgressBar from 'src/components/ProgressBar';
import NProgress from 'nprogress';

// Mocks
jest.mock('nprogress', () => ({
  configure: jest.fn(),
  start: jest.fn(),
  done: jest.fn(),
}));

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  usePathname: () => '/test-path',
}));

jest.mock('@mui/material', () => ({
  GlobalStyles: ({ styles }: any) => <div data-testid="global-styles" />,
  useTheme: () => ({
    palette: {
      primary: { main: '#1976d2' },
    },
  }),
}));

describe('ProgressBar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    cleanup();
  });

  it('renders GlobalStyles', () => {
    const { getByTestId } = render(<ProgressBar />);
    expect(getByTestId('global-styles')).toBeInTheDocument();
  });

  it('calls NProgress.configure on mount', () => {
    render(<ProgressBar />);
    expect(NProgress.configure).toHaveBeenCalledWith({ showSpinner: false });
  });

  it('attaches click event to anchor tags and triggers NProgress.start and router.push', async () => {
    // Add anchor to DOM before ProgressBar is rendered
    const anchor = document.createElement('a');
    anchor.href = '/another-path';
    anchor.textContent = 'Link';
    document.body.appendChild(anchor);

    render(<ProgressBar />);

    // Simulate a DOM mutation to trigger MutationObserver
    const newNode = document.createElement('span');
    document.body.appendChild(newNode);

    // Wait for MutationObserver to process
    await new Promise((resolve) => setTimeout(resolve, 0));

    // Now trigger the click event
    anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    expect(NProgress.start).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('http://localhost/another-path');
  });

  it('does not trigger NProgress for anchor with target="_blank"', () => {
    render(<ProgressBar />);
    const anchor = document.createElement('a');
    anchor.href = '/external';
    anchor.setAttribute('target', '_blank');
    document.body.appendChild(anchor);

    anchor.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    expect(NProgress.start).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('calls NProgress.done when history.pushState is called', () => {
    render(<ProgressBar />);
    window.history.pushState({}, '', '/somewhere');
    expect(NProgress.done).toHaveBeenCalled();
  });

  it('removes event listeners on cleanup', () => {
    const removeEventListenerSpy = jest.spyOn(Element.prototype, 'removeEventListener');
    const { unmount } = render(<ProgressBar />);
    const anchor = document.createElement('a');
    anchor.href = '/cleanup-test';
    document.body.appendChild(anchor);

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalled();
    removeEventListenerSpy.mockRestore();
  });
});
