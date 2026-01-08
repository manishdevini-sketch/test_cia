import * as ColorLinearProgress from 'src/stories/components/ColorLinearProgress';

jest.mock('src/hooks/useAuth', () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe('ColorLinearProgress Components', () => {
  it('should export ColorLinearProgress', () => {
    expect(ColorLinearProgress.ColorLinearProgress).toBeDefined();
  });
});
