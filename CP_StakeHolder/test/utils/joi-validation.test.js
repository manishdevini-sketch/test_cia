jest.mock('@cp/common', () => ({
    customJoi: require('joi').extend((joi) => ({
      type: 'string',
      base: joi.string(),
      rules: {
        restrictedCharacter: {
          validate(value, helpers) {
            const invalidPattern = /[~`!@#$%^&*()+={}\[\];:'"<>,/?\\]/;
            if (invalidPattern.test(value)) {
              return helpers.error('string.restrictedcharacter');
            }
            return value;
          },
        },
      },
    })),
  }));
  
  const Joi = require('joi');
  const { dataValidationSchema } = require('../../utils/joi-validation.js');

  const { fields } = require('../../config/constant');

  
  function getBaseData() {
    return {
      [fields.motivationsDesc]: 'Increase productivity',
      [fields.concernsDesc]: 'Budget limitations',
      [fields.level04]: 'Executive',
      [fields.description]: 'Stakeholder description',
      [fields.estOfEmp]: '[1-10]', // ✅ Required, valid value
      [fields.involvement]: 'High',
      [fields.influence]: 'Medium',
      [fields.ShgLoc]: 'New York',
      [fields.ActionType]: 'Inform',
      [fields.persona]: 'Buyer'
    };
  }
  
  
  
  
  
  const labelsObj = {
    'Stakeholder Group': 'Stakeholder Group',
    'Level 3': 'Level 3',
    Loc1: 'Loc1',
    Loc2: 'Loc2',
    Loc3: 'Loc3',
  };
  
  const getSchema = (level = 1) =>
    dataValidationSchema(labelsObj).prefs({ errors: { label: 'key' } });
  
  describe('dataValidationSchema', () => {
    it('should allow valid UUID ID', () => {
      const result = getSchema().validate({ ...getBaseData() });
      expect(result.error).toBeUndefined();
    });
  
    it('should fail invalid UUID', () => {
      const result = getSchema().validate({
        ...getBaseData(),
        ID: 'not-a-uuid',
      });
      expect(result.error?.details[0].message).toMatch(/ID/);
    });
  
    it('should fail missing required Stakeholder Group', () => {
      const data = {
        ...getBaseData(),
      };
      delete data['Stakeholder Group'];
      const result = getSchema().validate(data);
      expect(
        result.error?.details.some((e) =>
          e.message.includes('Stakeholder Group') || e.message.includes('is required')
        )
      ).toBeTruthy();
    });
  
    it('should fail persona with duplicate values', () => {
      const data = {
        ...getBaseData(),
        'Persona(s)': 'value1 | value1',
      };
      const result = getSchema().validate(data);
      expect(result.error?.details[0].message).toContain('Persona(s)');
    });
  
    it('should pass valid persona', () => {
      const data = {
        ...getBaseData(),
        'Persona(s)': 'Leader | Supporter',
      };
      const result = getSchema().validate(data);
      expect(result.error).toBeUndefined();
    });
  
    it('should fail if Level 3 is empty', () => {
      const data = {
        ...getBaseData(),
        'Level 3': '',
      };
      const result = getSchema().validate(data);
      expect(result.error?.details[0].message).toContain('Level 3');
    });
  
    it('should fail with pipe in Description', () => {
      const data = {
        ...getBaseData(),
        Description: 'Some | text',
      };
      const result = getSchema().validate(data);
      expect(result.error?.details[0].message).toContain('Description');
    });
  
    it('should pass valid Est # of Employees value', () => {
      const data = {
        ...getBaseData(),
        'Est # of Employees': '<50',
      };
      const result = getSchema().validate(data);
      expect(result.error).toBeUndefined();
    });
  
    it('should fail invalid Est # of Employees value', () => {
      const data = {
        ...getBaseData(),
        'Est # of Employees': '1000',
      };
      const result = getSchema().validate(data);
      expect(result.error?.details[0].message).toContain('Employees');
    });
  
    it('should validate required Location1 if level=1', () => {
      const schema = getSchema(1).validate(
        {
          ...getBaseData(),
          Loc1: '',
        },
        { context: { level: 1 } }
      );
      expect(schema.error?.details[0].message).toContain('Loc1');
    });
  
    it('should validate valid ShgLoc with numeric IDs', () => {
      const data = {
        ...getBaseData(),
        ShgLoc: JSON.stringify({ SHGLocjson: ['123', '456'] }),
      };
      const result = getSchema().validate(data);
      expect(result.error).toBeUndefined();
    });
  
    it('should fail ShgLoc with invalid JSON', () => {
      const data = {
        ...getBaseData(),
        ShgLoc: '{ bad json',
      };
      const result = getSchema().validate(data);
      expect(result.error?.details[0].message).toContain('ShgLoc');
    });
  
    it('should fail Action Type with invalid enum', () => {
      const data = {
        ...getBaseData(),
        'Action Type': 'Delete',
      };
      const result = getSchema().validate(data);
      expect(result.error?.details[0].message).toContain('Action Type');
    });
  
    it('should fail Action Type with pipe', () => {
      const data = {
        ...getBaseData(),
        'Action Type': 'Create | Delete',
      };
      const result = getSchema().validate(data);
      expect(result.error?.details[0].message).toContain('restricted character');
    });
  
    it('should pass Action Type with valid enum', () => {
      const data = {
        ...getBaseData(),
        'Action Type': 'Create',
      };
      const result = getSchema().validate(data);
      expect(result.error).toBeUndefined();
    });
  
    describe('Description field', () => {
      it('should fail Description with pipe character', () => {
        const result = getSchema().validate({
          ...getBaseData(),
          Description: 'Not | allowed',
        });
        expect(result.error?.details[0].message).toContain('Description');
      });
    });
  
    describe('Influence field', () => {
      it('should fail Influence with invalid enum value', () => {
        const result = getSchema().validate({
          ...getBaseData(),
          Influence: 'InvalidValue',
        });
        expect(result.error?.details[0].message).toContain('Influence');
      });
  
      it('should pass with Influence in enum', () => {
        const validEnumValue = 'High';
        const result = getSchema().validate({
          ...getBaseData(),
          Influence: validEnumValue,
        });
        expect(result.error).toBeUndefined();
      });
    });
  
    describe('Estimated Number of Employees', () => {
      it('should fail if Est # of Employees is not in allowed options', () => {
        const result = getSchema().validate({
          ...getBaseData(),
          'Est # of Employees': 'NotAllowed',
        });
        expect(result.error?.details[0].message).toContain('Employees');
      });
  
      it('should pass Est # of Employees if value is allowed', () => {
        const result = getSchema().validate({
          ...getBaseData(),
          'Est # of Employees': '51-100',
        });
        expect(result.error).toBeUndefined();
      });
    });
  
    describe('Location1 field with context', () => {
      it('should validate required Location1 if level = 1', () => {
        const result = getSchema(1).validate(
          {
            ...getBaseData(),
            Loc1: '',
          },
          { context: { level: 1 } }
        );
        expect(result.error?.details[0].message).toContain('Loc1');
      });
  
      it('should pass Location1 if non-empty at level = 1', () => {
        const { ['Est # of Employees']: _omit, ...safeData } = getBaseData();
        const result = getSchema(1).validate(
          {
            ...safeData,
            Loc1: 'New York',
          },
          { context: { level: 1 } }
        );
        expect(result.error).toBeUndefined();
      });
      
    });
  });
  