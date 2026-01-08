import * as CircularProgressWithLabel from 'src/stories/components/CircularProgressWithLabel';

jest.mock('src/hooks/useAuth', () => ({
  __esModule: true,
  default: jest.fn(),
}));

describe('CircularProgressWithLabel Components', () => {
  it('should export CircularProgressWithLabel', () => {
    expect(CircularProgressWithLabel.CircularProgressWithLabel).toBeDefined();
  });
});
