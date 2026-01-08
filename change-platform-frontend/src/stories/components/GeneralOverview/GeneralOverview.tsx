// react
import { ReactNode } from 'react';

// mui
import { Box } from '@mui/material';

// interface and stories
import {
  IMultiElementDivider,
  MultiElementDivider,
} from 'src/stories/components/MultiElementDivider/MultiElementDivider';

interface IGeneralOverview extends IMultiElementDivider {
  children: ReactNode;
}

const GeneralOverview = (props: IGeneralOverview) => (
  <Box>
    <MultiElementDivider {...props} />
    {props.children}
  </Box>
);

export default GeneralOverview;
