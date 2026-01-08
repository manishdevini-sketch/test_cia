'use client';

// mui
import { Stack, Fade } from '@mui/material';

// components
import { CIStakeholderPerceptionGraphFilter } from '@/stories/components/CIStakeholderPerception';
import { SectionTitle } from '@/stories/components/SectionTitle';
import { SkeletonLoading } from '@/stories/components/SkeletonLoading';
import StakeholderPerceptionInformationButton from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/(ci-stakeholder-perception)/StakeholderPerceptionInformationButton';
import { NoDataMessage } from '@/stories/components/NoDataMessage';

// types
import { SkeletonLoadingType } from '@/stories/components/SkeletonLoading/SkeletonLoading';
import { OrganizationOption } from 'src/validator/organization-filters';
import { ProgramCIStakeholderGroupPerception } from 'src/validator/change-impacts';

// static data
import {
  ciPerceptionData,
  fadeInTimeout,
  levelList,
  noDataMessageChangeImpactContent,
} from 'src/_cmp_static';

// hooks
import useProgramChangeImpacts from 'src/hooks/backend/useProgramChangeImpacts';

interface ICIPerceptionByStakeholder {
  ciStakeholderGroupPerception: ProgramCIStakeholderGroupPerception;
  showContent: boolean;
  programId: string;
  rowGap: string | number;
  isLoading: boolean;
  organizationOptions: OrganizationOption;
  hideDescription: boolean;
  isFilterLoading: boolean;
}

const CIPerceptionByStakeholder = ({
  ciStakeholderGroupPerception,
  showContent,
  rowGap,
  isLoading,
  programId,
  organizationOptions,
  hideDescription,
  isFilterLoading,
}: ICIPerceptionByStakeholder) => {
  const { errorCIStakeholderGroupPerception } = useProgramChangeImpacts(programId);

  const showPerceptionGraphFilter = (
    <CIStakeholderPerceptionGraphFilter
      organizationOptions={organizationOptions}
      programId={programId}
      rowGap={rowGap}
      levelList={levelList}
      isLoading={isLoading}
      isFilterLoading={isFilterLoading}
    />
  );

  const showPerceptionGraphFilterContent = errorCIStakeholderGroupPerception ? (
    <NoDataMessage
      programId={programId}
      content={noDataMessageChangeImpactContent.perception}
      isLoadingError
    />
  ) : (
    showPerceptionGraphFilter
  );

  return (
    <Fade in={showContent} unmountOnExit>
      <Stack id="CIPerceptionByStakeholder" rowGap={rowGap}>
        <SectionTitle
          title={ciPerceptionData?.title}
          subtitle={ciPerceptionData?.subTitle}
          tooltip={<StakeholderPerceptionInformationButton />}
          hideDescription={hideDescription}
        />
        {showPerceptionGraphFilterContent}
      </Stack>
    </Fade>
  );
};

export default CIPerceptionByStakeholder;
