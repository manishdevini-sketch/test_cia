import { isNull, isUndefined } from 'lodash';

export const shortenToDisplayLength = (text: string | undefined | null, length: number) => {
  const maxLength = length;
  if (isNull(text) || isUndefined(text)) {
    return <span>—</span>;
  }
  if (text.length > maxLength) {
    return <span>{`${text.substring(0, maxLength - 3)}...`}</span>;
  }
  return <span>{text}</span>;
};
