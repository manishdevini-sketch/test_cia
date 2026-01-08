const { validatePayload } = require('../../middleware/userPayloadSchema');
const { CustomError } = require('@cp/common');

describe('validatePayload', () => {
    it('should throw an error if unknown parameters are present', () => {
        const ctx = {};
        const req = {
          body: {
            fileName: 'example.txt',
            clientId: '123',
            unknownParam: 'value',
          },
        };
      
        // Correctly matching the CustomError that will be thrown
        expect(() => validatePayload(ctx, req)).rejects.toThrow('Unknown parameter(s):');
      });

      it('should throw an error if invlaid file format', async () => {
        const ctx = {};
        const req = {
          body: {
            fileName: 'file.', // Valid extension but should trigger an invalid type
            clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714'
          }
        };
    
        await expect(validatePayload(ctx, req)).rejects.toThrow('Invalid file format');
      });


      it('should throw an error if validateFileType returns an error', async () => {
        const ctx = {};
        const req = {
          body: {
            fileName: 'file.txt', // Valid extension but should trigger an invalid type
            clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714'
          }
        };
    
        await expect(validatePayload(ctx, req)).rejects.toThrow('File is not in CSV format!');
      });
});