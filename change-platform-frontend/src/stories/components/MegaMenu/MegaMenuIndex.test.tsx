import * as MegaMenuModule from 'src/stories/components/MegaMenu';

jest.mock('src/hooks/useAuth', () => ({
  __esModule: true,
  default: jest.fn(),
}));

// Check if the components are properly exported
describe('MegaMenu Components', () => {
  it('should export MegaMenu, HoverableTypography, and ProjectsContent', () => {
    expect(MegaMenuModule.MegaMenu).toBeDefined();
    expect(MegaMenuModule.HoverableTypography).toBeDefined();
    expect(MegaMenuModule.ProjectsContent).toBeDefined();
  });
});
