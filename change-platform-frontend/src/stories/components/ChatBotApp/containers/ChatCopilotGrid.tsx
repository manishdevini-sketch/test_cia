'use client';

import React, { useState, useEffect, ReactNode } from 'react';

// mui
import { Grid, useTheme, Stack } from '@mui/material';

export interface IChatCopilotGrid {
  itemsPerRow?: number;
  clickable?: boolean;
  onCardClick?: (index: number | null) => void;
  children: ReactNode | Array<ReactNode>;
}

const ChatCopilotGrid = ({
  itemsPerRow = 2,
  clickable = false,
  onCardClick,
  children,
}: IChatCopilotGrid) => {
  const theme = useTheme();
  const [clickedIndex, setClickedIndex] = useState<number | null>(clickable ? 0 : null);

  // Automatically select the first card when clickable is true
  useEffect(() => {
    if (clickable && clickedIndex === null) {
      setClickedIndex(0);
      onCardClick && onCardClick(0);
    }
  }, [clickable, clickedIndex, children, onCardClick]);

  return (
    <Grid container>
      {Array.isArray(children) &&
        children.map((item) => (
          <Grid item xs={12 / itemsPerRow} padding={0}>
            {item}
          </Grid>
        ))}

      {!Array.isArray(children) && (
        <Grid item xs={12 / itemsPerRow} padding={0}>
          {children}
        </Grid>
      )}
    </Grid>
  );
};

export default ChatCopilotGrid;
