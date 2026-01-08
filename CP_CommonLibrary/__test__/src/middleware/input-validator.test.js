const customJoi = require('../../../src/middleware/input-validator');
const Joi = require('joi');

describe('Custom Joi Validator', () => {
    it('should validate input without restricted patterns', () => {
        const validInputs = [
            'Marketing group',
            'Hello World',
            'This is a safe string',
            '1234567890',
            'No scripts or harmful content here'
        ];

        validInputs.forEach(input => {
            const result = customJoi.string().restrictedCharacter().validate(input);
            expect(result.error).toBeUndefined(); // Should not have any validation errors
        });
    });

    it('should invalidate input with restricted patterns', () => {
        const invalidInputs = [
            '<script>alert("XSS")</script>',
            'SELECT * FROM users',
            'cat /etc/passwd',
            'Hello; DROP TABLE users;',
            'javascript:alert(1)',
            'onerror="alert(1)"'
        ];

        invalidInputs.forEach(input => {
            const result = customJoi.string().restrictedCharacter().validate(input);
            expect(result.error).toBeDefined(); // Should have a validation error
            expect(result.error.message).toEqual('\"value\" contains restricted characters or patterns that may pose a security risk.');
        });
    });
});