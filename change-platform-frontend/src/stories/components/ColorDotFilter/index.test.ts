import * as exports from './index';

describe('ColorDotFilter index exports', () => {
    it('should export ColorDotFilter component', () => {
        expect(exports.ColorDotFilter).toBeDefined();
        expect(typeof exports.ColorDotFilter).toBe('function');
    });
});
