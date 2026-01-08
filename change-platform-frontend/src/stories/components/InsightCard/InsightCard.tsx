/* eslint-disable react-hooks/rules-of-hooks */
// components
import {
  IInsightCardBody,
  IInsightCardHeader,
  InsightCardBody,
  InsightCardHeader,
  IRowData,
} from '@/stories/components/InsightCard';
import {
  NoInsightCardData,
  InsufficientCardData,
} from '@/stories/components/InsightCard/ErrorInsightCard';

// mui
import { Box, Stack, SxProps, useTheme, Typography } from '@mui/material';
import { fadeInTimeout } from 'src/_cmp_static';
import { SkeletonLoading } from 'src/stories/components/SkeletonLoading';
import { SkeletonLoadingType } from 'src/stories/components/SkeletonLoading/SkeletonLoading';
import useClientLabel from 'src/hooks/backend/useClientLabel';
import useProgramStakeholderInsights from 'src/hooks/backend/useProgramStakeholderInsights';
import useProjectStakeholderInsights from 'src/hooks/backend/useProjectStakeholderInsights';

export interface IInsightData {
  id?: string;
  title?: string;
  subBusinessAreaName?: string;
  subHeader?: string;
  subtitle?: string;
  programName?: string;
  data?: IRowData;
}

interface IInsightCard extends IInsightCardHeader, IInsightCardBody {
  errorTitle?: string;
  insight?: IInsightData | null;
  handleEmailClick?: () => void;
  sx?: SxProps;
  isSkeletonLoading?: boolean;
  level?: string;
  label: string;
  id: string;
  isError?: boolean;
  handleExploreMore: (index: number) => void;
  noData?: string;
  isStakeholderDataEmpty?: boolean;
  isStakholderData?: boolean;
}

export const InsightCard = ({
  options,
  selectedOptions,
  handleSelectOnSelect,
  insight,
  errorTitle,
  handleEmailClick,
  tooltipText,
  tooltipHeader,
  isDisabled,
  link,
  sx,
  isSkeletonLoading,
  level,
  label,
  id,
  isError,
  handleExploreMore,
  noData,
  isStakeholderDataEmpty,
  isStakholderData,
}: IInsightCard) => {
  const theme = useTheme();
  const getPeriod = () => selectedOptions?.[0] || 'This month';
  const stakeholderHook =
    level === 'PROJECT'
      ? useProjectStakeholderInsights(id, {
          category: label,
          period: getPeriod(),
        })
      : useProgramStakeholderInsights(id, {
          category: label,
          period: getPeriod(),
        });

  const { isLoadingStakeholderInsights, isValidatingStakeholderInsights } = stakeholderHook;
  const { clientLabel } = useClientLabel();

  const NoCardData = (
    <Stack
      direction="column"
      alignItems={'flex-start'}
      justifyContent="center"
      rowGap={3}
      sx={{ width: '100%', ...sx }}
    >
      <Typography
        sx={{
          color: theme.newPalette.blue[50],
          ...theme.newTypography.title.h2,
        }}
      >
        None
      </Typography>
      <Box sx={{ width: '100%', borderBottom: 1, borderColor: theme.newPalette.neutrals[70] }} />
      <Typography sx={{ width: 200, ...theme.newTypography.title.h3 }}>{noData}</Typography>
    </Stack>
  );

  return insight ? (
    <Stack
      key={insight.id}
      direction="column"
      rowGap={3}
      alignItems="center"
      sx={{
        width: '590px !important',
        height: (insight?.data?.tableData?.length ?? 0) > 0 ? 'auto' : 370,
        borderRadius: theme.spacing(2),
        ...sx,
      }}
    >
      <InsightCardHeader
        title={insight.title}
        tooltipHeader={tooltipHeader}
        tooltipText={tooltipText}
        selectedOptions={selectedOptions}
        options={options}
        subBusinessAreaName={insight.subBusinessAreaName}
        handleSelectOnSelect={handleSelectOnSelect}
        isDisabled={isDisabled}
        isShowSelect={!!insight?.data}
        isSkeletonLoading={
          isSkeletonLoading || isLoadingStakeholderInsights || isValidatingStakeholderInsights
        }
      />
      <InsightCardBody
        header={insight.title}
        subHeader={insight.subHeader}
        subtitle={insight.subtitle}
        programName={insight.programName}
        data={insight.data}
        handleEmailClick={handleEmailClick}
        link={link}
        isSkeletonLoading={
          isSkeletonLoading || isLoadingStakeholderInsights || isValidatingStakeholderInsights
        }
        id={id}
        handleExploreMore={handleExploreMore}
        subBusinessAreaName={insight.subBusinessAreaName}
      />
    </Stack>
  ) : (
    <Stack
      direction="column"
      rowGap={3}
      alignItems="center"
      sx={{ width: '590px', borderRadius: theme.spacing(2), ...sx }}
    >
      <InsightCardHeader
        title={errorTitle}
        subBusinessAreaName={
          level === 'PROGRAM' ? `(${clientLabel.level03})` : `(${clientLabel.level04})`
        }
        tooltipHeader={tooltipHeader}
        tooltipText={tooltipText}
        selectedOptions={selectedOptions}
        options={options}
        handleSelectOnSelect={handleSelectOnSelect}
        isDisabled={isDisabled}
        isShowSelect={!isError}
        isSkeletonLoading={
          isSkeletonLoading || isLoadingStakeholderInsights || isValidatingStakeholderInsights
        }
      />

      <SkeletonLoading
        variant={SkeletonLoadingType.SGINSIGHTSNODATA}
        crossFadeChildren
        fadeInTimeout={fadeInTimeout}
        sx={{ width: '100%' }}
      >
        {isSkeletonLoading ||
        isLoadingStakeholderInsights ||
        isValidatingStakeholderInsights ? null : !isError ? (
          NoCardData
        ) : isStakeholderDataEmpty ? (
          <div style={{ transform: isStakholderData ? 'translate(0%, 60%)' : 'none' }}>
            <InsufficientCardData handleEmailClick={handleEmailClick} />
          </div>
        ) : (
          <div style={{ transform: isStakholderData ? 'translate(0%, 60%)' : 'none' }}>
            <NoInsightCardData handleEmailClick={handleEmailClick} />
          </div>
        )}
      </SkeletonLoading>
    </Stack>
  );
};
