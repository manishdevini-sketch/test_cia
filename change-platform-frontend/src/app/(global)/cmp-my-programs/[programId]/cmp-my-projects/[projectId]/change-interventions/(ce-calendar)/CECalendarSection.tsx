'use client';

// mui
import { Stack, SxProps, Fade } from '@mui/material';

// components
import { CECalendar } from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/CECalendar';
import { SectionTitle } from '@/stories/components/SectionTitle';

// static
import { communicationCalendarHeader } from 'src/_cmp_static';

// type
import { CommunicationsArray } from 'src/validator/communications/communications';

interface Props {
  hideDescription: boolean;
  rowGap: string | number;
  projectCommunications: CommunicationsArray;
  sx?: SxProps;
  headerHeight: number | undefined;
  showContent: boolean;
}

export const CECalendarSection = ({
  rowGap,
  hideDescription,
  projectCommunications,
  sx,
  headerHeight,
  showContent,
}: Props) => (
  <Fade in={showContent} unmountOnExit>
    <Stack
      rowGap={rowGap}
      sx={sx}
      style={{
        scrollMarginTop: headerHeight,
      }}
      id="CECalendar"
    >
      <SectionTitle
        title={communicationCalendarHeader.title}
        subtitle={communicationCalendarHeader.description}
        hideDescription={hideDescription}
      />
      {<CECalendar communications={projectCommunications || []} />}
    </Stack>
  </Fade>
);
