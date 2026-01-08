'use client';

// react
import { useMemo } from 'react';

// mui
import { Box, Grid } from '@mui/material';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// hooks
import useReferenceData from 'src/hooks/backend/useReferenceData';
import { useParams } from 'next/navigation';

// icon
import { SquareForeshadowIcon } from 'src/icons/detailIcons';

// component
import { GenericChildProps } from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/communication-detail/[commId]/page';
import AttributeTable from '@/change-interventions/communication-detail/AttributeTable';
import { DetailsDetailsSection } from 'src/stories/components/DetailsDetailsSection';

// interface
import {
  AttributesConfigurationProps,
  attributesConfiguration,
} from '@/change-interventions/communication-detail/PageConfiguration';

// types
import { CommunicationState } from 'src/@types/communication';

function isFieldEmpty(obj: object, key: string) {
  // checks if a key does not exist in an object or the array is empty
  return obj[key] === undefined;
}

const DetailsSection = ({
  communicationTemporary,
  setCommunicationTemporary,
  isAddCommunication,
  isEditMode,
  showEditIcon,
  isErrorFree,
  onDividerClick,
  errors,
  handleForm,
  manipulate,
  handleGetlevel04Ids,
  organizationOptions,
  hasLocationError,
}: GenericChildProps) => {
  const communicationState = useSelector(
    (state: TRootState) => state.communication
  ) as CommunicationState;
  const params = useParams();
  const projectId = typeof params?.projectId !== undefined ? (params?.projectId as string) : '';

  const { referenceData, isLoadingReferenceData } = useReferenceData({ projectId });

  const tableContents: AttributesConfigurationProps[] = useMemo(
    () =>
      attributesConfiguration(referenceData).map((config) => {
        const isDisabled = isFieldEmpty(communicationTemporary, config.column);
        return {
          ...config,
          title: communicationState.allCleanAttributeNamesMapping[config.column]
            ? `${communicationState.allCleanAttributeNamesMapping[config.column]}`
            : config.title ?? '',
          isRequired: config.isRequired ?? true,
          isDisabled: config.isDisabled ?? isDisabled,
        } as AttributesConfigurationProps;
      }),
    [communicationTemporary, referenceData]
  );

  const handleFieldChange = (field: string, value: string | string[] | undefined) => {
    if (handleForm) handleForm(field, value);
  };

  return (
    <DetailsDetailsSection
      isErrorFree={isErrorFree}
      isRequired={!showEditIcon || isEditMode || isAddCommunication}
      isEditMode={isEditMode}
      icon={<SquareForeshadowIcon />}
      title="Details"
      showInfoIcon={false}
      showEditIcon={showEditIcon}
      handleClick={onDividerClick}
    >
      {/* attributes table */}
      <Grid container direction="column">
        {tableContents.map((content) => (
          <Box
            key={`attributes-box-${content.column}`}
            style={{ height: 'fit-content', display: 'contents' }}
          >
            <Grid item xs={12} alignItems="center" alignContent="center" display="contents">
              {['locations', 'workstreams', 'languages'].includes(content.column) &&
              isLoadingReferenceData ? null : (
                <AttributeTable
                  key={`attributes-item-${content.column}`}
                  isEditMode={isEditMode}
                  showEditIcon={showEditIcon}
                  content={content}
                  communicationTemporary={communicationTemporary}
                  isAddCommunication={isAddCommunication}
                  handleFieldChange={handleFieldChange}
                  isErrorFree={isErrorFree}
                  errors={errors}
                  manipulate={manipulate}
                  // @ts-ignore
                  handleGetlevel04Ids={handleGetlevel04Ids}
                  organizationOptions={organizationOptions}
                  hasLocationError={hasLocationError}
                />
              )}
            </Grid>
          </Box>
        ))}
      </Grid>
    </DetailsDetailsSection>
  );
};

export default DetailsSection;
