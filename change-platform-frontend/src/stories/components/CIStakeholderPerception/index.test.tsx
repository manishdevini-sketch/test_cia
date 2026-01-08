jest.mock('@/stories/components/CIStakeholderPerception/CIStakeholderPerceptionGraph', () => ({
  CIStakeholderPerceptionGraph: 'mocked-graph-component',
}));

jest.mock(
  '@/stories/components/CIStakeholderPerception/CIStakeholderPerceptionGraphFilter',
  () => 'mocked-filter-component'
);

import * as IndexExports from './index';

describe('CIStakeholderPerception index exports', () => {
  it('exports CIStakeholderPerceptionGraph component', () => {
    expect(IndexExports.CIStakeholderPerceptionGraph).toBeDefined();
  });

  it('exports CIStakeholderPerceptionGraphFilter component', () => {
    expect(IndexExports.CIStakeholderPerceptionGraphFilter).toBeDefined();
  });

  it('has exactly two exports', () => {
    const exportedKeys = Object.keys(IndexExports);
    expect(exportedKeys).toHaveLength(2);
    expect(exportedKeys).toEqual(
      expect.arrayContaining(['CIStakeholderPerceptionGraph', 'CIStakeholderPerceptionGraphFilter'])
    );
  });

  it('exports the expected components', () => {
    expect(IndexExports.CIStakeholderPerceptionGraph).toBe('mocked-graph-component');
    expect(IndexExports.CIStakeholderPerceptionGraphFilter).toBe('mocked-filter-component');
  });
});
