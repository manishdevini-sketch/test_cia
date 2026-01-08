// react
import { ReactNode } from 'react';

// mui
import { Stack, StackProps } from '@mui/material';

// components
import {
  MultiElementDivider,
  IMultiElementDivider,
} from 'src/stories/components/MultiElementDivider';

export interface IDetailsDetailsSection extends IMultiElementDivider {
  stackProps?: StackProps;
  children?: ReactNode;
}

export function DetailsDetailsSection({
  stackProps,
  children,
  ...multiElementDividerProps
}: IDetailsDetailsSection) {
  return (
    <Stack {...stackProps}>
      {/* divider to toggle editMode */}
      <MultiElementDivider {...multiElementDividerProps} />

      {/* DetailsDetailsRowItem/ Attributes Table */}
      {children}
    </Stack>
  );
}
