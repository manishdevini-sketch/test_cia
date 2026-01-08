// mui
import { SxProps } from '@mui/material';

export const highlightText = (
  text: string,
  query: string,
  sx?: SxProps,
  maxLength?: number,
  isTruncated?: boolean
) => {
  if (!query) {
    return isTruncated && text.length > (maxLength || 0) ? `${text.slice(0, maxLength)}...` : text;
  }

  const parts = text.split(new RegExp(`(${query})`, 'gi'));
  let totalLength = 0;

  const highlighted = parts.reduce<JSX.Element[]>((acc, part) => {
    if (isTruncated && totalLength >= (maxLength || 0)) return acc;

    const remainingLength = isTruncated ? (maxLength || 0) - totalLength : part.length;
    const truncatedPart = part.slice(0, remainingLength);

    if (part.toLowerCase() === query.toLowerCase()) {
      acc.push(
        <span key={`${text}-${part}-${Math.random()}`} style={{ ...sx } as React.CSSProperties}>
          {truncatedPart}
        </span>
      );
    } else {
      acc.push(<span key={`${text}-${part}-${Math.random()}`}>{truncatedPart}</span>);
    }

    totalLength += truncatedPart.length;
    return acc;
  }, []);

  if (isTruncated && totalLength < text.length) {
    highlighted.push(<span key="ellipsis">...</span>);
  }

  return highlighted;
};
