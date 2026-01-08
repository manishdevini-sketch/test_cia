const { BadRequestError } = require('@cp/common/src/errors');
const { validateBody, validatePayload, validateFileType } = require('../../middleware/languageSchema');
const { CustomError } = require('@cp/common');

describe('validateBody', () => {
  it('should throw an error if unknown parameters are present', () => {
    const body = {
      fileName: 'example.txt',
      clientId: '123',
      unknownParam: 'value',
    };

    expect(() => validateBody(body)).toThrow(
      new CustomError(
        'Unknown parameter(s): unknownParam',
        400,
        {
          success: false,
          error: 'Unknown error message',
        }
      )
    );
  });


  it('should throw an error if the request body is missing', async () => {
    const ctx = {};
    const req = {}; // empty req body
  
    await expect(validatePayload(ctx, req)).rejects.toThrow('Missing request body');
  });
  

  it('should throw an error if the fileName has no extension', async () => {
    const ctx = {};
    const req = {
      body: {
        fileName: 'fileWithoutExtension', // No extension
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714'
      }
    };
  
    // We only match the message here for simplicity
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