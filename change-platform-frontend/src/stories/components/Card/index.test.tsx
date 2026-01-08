// index.test.ts
import { ClickableCard, InteractiveCards } from 'src/stories/components/Card/index';
import CategoryCard from 'src/stories/components/Card/CategoryCard';

describe('index.tsx', () => {
  it('should export CustomTableCommsFilter', () => {
    expect(InteractiveCards).toBeDefined();
  });
  it('should export CustomTableCommsFilter', () => {
    expect(ClickableCard).toBeDefined();
  });
  it('should export CustomTableCommsFilter', () => {
    expect(CategoryCard).toBeDefined();
  });
});
