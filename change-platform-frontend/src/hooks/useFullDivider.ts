import { useCallback, useState } from 'react';

// Custom hook for determining whether a divider line in widgets should be
// full width (due to line being focused).
export function useFullDivider() {
  const [focusRowIndex, setFocusRowIndex] = useState(-1);

  function onRowFocus(rowIndex: number, isFocused: boolean) {
    let newIndex = focusRowIndex;

    if (isFocused) {
      newIndex = rowIndex;
    } else if (rowIndex === focusRowIndex) {
      newIndex = -1;
    }

    if (newIndex !== focusRowIndex) {
      setFocusRowIndex(newIndex);
    }
  }

  const showFullDivider = useCallback(
    (index: number): boolean => focusRowIndex === index || focusRowIndex === index + 1,
    [focusRowIndex, setFocusRowIndex]
  );
  const onRowFocusCallback = useCallback(
    (rowIndex: number, isFocused: boolean): void => onRowFocus(rowIndex, isFocused),
    [focusRowIndex, setFocusRowIndex]
  );
  const ret = {
    showFullDivider,
    onRowFocusCallback,
  };

  return ret;
}
