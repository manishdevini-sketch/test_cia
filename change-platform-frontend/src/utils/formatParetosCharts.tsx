import { AXIS_TYPES } from 'src/@types/paretosChat';

export const formatDataLabel = (axisType: AXIS_TYPES) => {
  let formatPattern = '';
  let formatter: Function | undefined;
  switch (axisType) {
    case AXIS_TYPES.DATE:
      formatPattern = 'dd/MM/yy';
      break;
    case AXIS_TYPES.NUMBER:
      formatter = (val: string) => `${Math.round(parseInt(val) * 100) / 100}`;
      break;
    case AXIS_TYPES.STRING:
      formatter = (val: string) => val.split(' ');
      break;
  }
  return { format: formatPattern, formatter };
};

export const formatDataValue = (value: string, axisType: AXIS_TYPES) => {
  let convertedValue: string | number = value;
  switch (axisType) {
    case AXIS_TYPES.DATE:
      convertedValue = new Date(value).getTime();
      break;
    case AXIS_TYPES.NUMBER:
      break;
    case AXIS_TYPES.STRING:
      break;
  }
  return convertedValue;
};
