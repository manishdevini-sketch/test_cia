// react
import { useMemo } from 'react';

// mui
import { Grid, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import GeneralOverview from 'src/stories/components/GeneralOverview/GeneralOverview';
import { GenericChildProps } from '@/[programId]/cmp-my-projects/[projectId]/change-interventions/communication-detail/[commId]/page';
import { SelectComponent } from 'src/stories/components/Select/Select';

// types
import { IOption } from 'src/@types/option';

type ICommonConfig<T> = {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  options: T[];
};

interface IMenuData<T> {
  name: string;
  value: T;
}

interface ICommunicationMenu extends IMenuData<string> {
  id: string;
  backgroundColor?: string;
  color?: string;
}

type TContentEventType = ICommonConfig<IOption>;
type TChannelMedium = ICommonConfig<ICommunicationMenu>;
type TCommunicationStatus = ICommonConfig<ICommunicationMenu>;

interface IOverviewConfig {
  communicationStatus: TCommunicationStatus;
  channelMedium: TChannelMedium;
  contentEventType: TContentEventType;
}

interface ICEDetailOverview extends GenericChildProps {
  overviewConfig: IOverviewConfig;
  onSelect: ({ value, name }: { value: string; name: string }) => void;
}

const CDGeneralOverview = ({
  overviewConfig,
  communicationTemporary,
  isEditMode,
  showEditIcon,
  onDividerClick,
  isErrorFree,
  isAddCommunication,
  onSelect,
  errors,
}: ICEDetailOverview) => {
  const theme = useTheme();
  const { communicationStatus, channelMedium, contentEventType } = overviewConfig;

  const handleSelectOption = (value, name) => {
    onSelect?.({ value, name });
  };

  const defaultCommunicationStatus = useMemo<IOption | undefined>(
    () =>
      communicationStatus.options.find(
        (i) =>
          i.value.toLowerCase() === communicationTemporary[communicationStatus.name]?.toLowerCase()
      ),
    [communicationTemporary]
  );

  const defaultChannelMedium = useMemo<IOption | undefined>(
    () =>
      channelMedium.options.find(
        (i) => i.value.toLowerCase() === communicationTemporary[channelMedium.name]?.toLowerCase()
      ),
    [communicationTemporary]
  );

  const defaultContentEventType = useMemo<IOption[] | undefined>(
    () =>
      contentEventType.options?.filter((i) =>
        communicationTemporary[contentEventType.name]
          ?.map((val) => val.toLowerCase())
          .includes(i.name.toLowerCase())
      ),
    [communicationTemporary]
  );

  return (
    <GeneralOverview
      icon={
        <Iconify
          icon={'material-symbols:query-stats'}
          sx={{ width: theme.spacing(2.75), height: theme.spacing(2.63) }}
        />
      }
      title="Communications ID"
      value={communicationTemporary?.communicationId}
      isRequired={!showEditIcon || isEditMode || isAddCommunication}
      isEditMode={isEditMode}
      handleClick={onDividerClick}
      showInfoIcon={false}
      showEditIcon={showEditIcon}
      isErrorFree={isErrorFree}
    >
      <Grid container flexDirection="row" columnGap={0} sx={{ mt: theme.spacing(2) }}>
        {/* communication status */}
        <Grid item xs={4}>
          <SelectComponent
            titleText={communicationStatus.label}
            isRequired
            hasError={
              !!errors?.communicationStatus ||
              (!isErrorFree && !communicationTemporary[communicationStatus.name])
            }
            statusMode
            multiple={false}
            isEditMode={isEditMode}
            options={communicationStatus.options}
            width={232}
            height={48}
            value={defaultCommunicationStatus?.value ? [defaultCommunicationStatus.value] : []}
            onSelect={(selected) => handleSelectOption(selected[0], communicationStatus.name)}
            panelMaxWidth={614}
            enableTooltip
          />
        </Grid>
        {/* channel medium */}
        <Grid item xs={4}>
          <SelectComponent
            titleText={channelMedium.label}
            isRequired
            hasError={
              !!errors?.channelMedium ||
              (!isErrorFree && communicationTemporary[channelMedium.name].length === 0)
            }
            multiple={false}
            isEditMode={isEditMode}
            options={channelMedium.options}
            width={232}
            height={48}
            value={defaultChannelMedium?.value ? [defaultChannelMedium.value] : []}
            onSelect={(selected) => handleSelectOption(selected[0], channelMedium.name)}
            panelMaxWidth={614}
            enableTooltip
          />
        </Grid>
        {/* content event type */}
        <Grid item xs={4}>
          <SelectComponent
            showSearchBar
            titleText={contentEventType.label}
            isRequired
            hasError={
              !!errors?.contentEventType ||
              (!isErrorFree && communicationTemporary[contentEventType.name]?.length === 0)
            }
            multiple
            isEditMode={isEditMode}
            options={contentEventType.options}
            width={232}
            height={48}
            value={(defaultContentEventType ?? []).map((i) => i.value)}
            onSelect={(selected) => handleSelectOption(selected, contentEventType.name)}
            panelMaxWidth={614}
            enableTooltip
          />
        </Grid>
      </Grid>
    </GeneralOverview>
  );
};

export default CDGeneralOverview;
