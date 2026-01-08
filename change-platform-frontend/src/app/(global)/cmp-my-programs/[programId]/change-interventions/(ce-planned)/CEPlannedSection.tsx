// mui
import { Stack, SxProps } from '@mui/material';

// components
import CEPlannedEngagements from '@/[programId]/change-interventions/CEPlannedEngagements';
import { SectionTitle } from '@/stories/components/SectionTitle';

// static
import { CEPlannedInfo } from '@/[programId]/change-interventions/(ce-planned)/CEPlannedInfo';
import { commsPlannedGraphInfo, communicationPlannedTitles } from 'src/_cmp_static';

interface Props {
  hideDescription: boolean;
  rowGap: string | number;
  programId: string;
  headerHeight: number | undefined;
  sx?: SxProps;
}

export const CEPlannedSection = ({
  hideDescription,
  rowGap,
  programId,
  headerHeight,
  sx,
}: Props) => (
  <Stack
    style={{ scrollMarginTop: headerHeight }}
    rowGap={rowGap}
    justifyContent="flex-end"
    sx={{
      flexDirection: 'column',
      width: '100%',
      ...sx,
    }}
    id="CEPlanned"
  >
    <SectionTitle
      title={communicationPlannedTitles.title}
      subtitle={communicationPlannedTitles.subtitle}
      tooltip={<CEPlannedInfo data={commsPlannedGraphInfo} />}
      hideDescription={hideDescription}
    />
    <CEPlannedEngagements programId={programId} />
  </Stack>
);
