// mui
import { Stack, SxProps, Fade } from '@mui/material';

// components
import CEPlanned from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/CEPlanned';
import { PlannedCEInformationButton } from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/PlannedCEInformationButton';
import { SectionTitle } from '@/stories/components/SectionTitle';

// static
import { communicationPlannedTitles } from 'src/_cmp_static';

interface Props {
  hideDescription: boolean;
  rowGap: string | number;
  programId: string;
  projectId: string;
  headerHeight: number | undefined;
  showContent: boolean;
  sx?: SxProps;
}

export const CEPlannedSection = ({
  hideDescription,
  rowGap,
  programId,
  projectId,
  headerHeight,
  showContent,
  sx,
}: Props) => (
  <Fade in={showContent} unmountOnExit>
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
        tooltip={<PlannedCEInformationButton />}
        hideDescription={hideDescription}
      />
      <CEPlanned projectId={projectId} programId={programId} />
    </Stack>
  </Fade>
);
