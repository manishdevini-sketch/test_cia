// next
import _ from 'lodash';

// mui
import { Box, Grid, IconButton, Stack, useTheme, TextField } from '@mui/material';

// component
import { Iconify } from 'src/stories/components/Iconify';

// interface
import { GenericChildProps } from '@/[programId]/cmp-my-projects/[projectId]/stakeholder-analysis/stakeholder-detail/[stakeholderId]/page';

// stories
import { Tooltip } from 'src/stories/components/Tooltip/Tooltip';
import GeneralOverview from 'src/stories/components/GeneralOverview/GeneralOverview';
import { DetailsTitleSection } from 'src/stories/components/DetailsTitleSection';

const dividerData = {
  icon: (
    <Iconify icon={'material-symbols:attractions-outline'} sx={{ width: '24px', height: '24px' }} />
  ),
  title: 'Overall',
  value: '',
  isRequired: true,
  showEditIcon: false,
  showInfoIcon: false,
};

const textAreaConfig = [
  {
    id: 'noOfStakeholders',
    name: 'noOfStakeholders',
    label: 'Number of stakeholders',
    characterLimit: 300,
  },
  {
    id: 'motValueDrivers',
    name: 'motivations',
    label: 'Motivations and value drivers',
    characterLimit: 250,
  },
  {
    id: 'barriers',
    name: 'concerns',
    label: 'Concerns and barriers',
    characterLimit: 200,
  },
];

function StakeholderOverview({
  stakeholderDetails,
  stakeholderTemporary,
  setStakeholderTemporary,
  isAddEntity,
  isEditMode,
  isErrorFree,
}: GenericChildProps) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setStakeholderTemporary({ ...stakeholderTemporary, [name]: value });
  };

  const theme = useTheme();

  return (
    <Stack direction={'column'} spacing={17.25}>
      <Box>
        {isAddEntity && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }} mb={1}>
            <Tooltip title={isEditMode ? 'Edit' : ''} placement="top">
              <IconButton>
                <Iconify
                  color={theme.palette.grey[500]}
                  icon={'mdi:info-circle-outline'}
                  width={18}
                  height={18}
                />
              </IconButton>
            </Tooltip>
          </Box>
        )}

        <DetailsTitleSection
          isAddMode={isAddEntity}
          isEditMode={isEditMode}
          title={
            isEditMode ? stakeholderTemporary?.level04?.name : stakeholderDetails?.level04?.name
          }
          subtitle={isEditMode ? stakeholderTemporary.description : stakeholderDetails.description}
          showEditIcon={false}
          maxRows={2}
        />
      </Box>

      <GeneralOverview {...dividerData} isErrorFree={isErrorFree} sx={{ border: 0 }}>
        <Grid
          container
          pt={2}
          spacing={{ xs: 1, sm: 1, md: 2 }}
          direction={{ sm: 'column', md: 'row' }}
        >
          {isEditMode
            ? textAreaConfig.map((field) => (
                <Grid item key={field.id} xs={2} sm={2} md={4}>
                  <Box>{field.label}</Box>
                  <TextField
                    name={field.name}
                    value={
                      field.name === 'noOfStakeholders'
                        ? stakeholderTemporary.noOfEmployees
                        : field.name === 'motivations'
                          ? stakeholderTemporary.motValueDrivers
                          : field.name === 'concerns'
                            ? stakeholderTemporary.barriers
                            : null
                    }
                    onChange={handleChange}
                    placeholder="Enter description here"
                    multiline
                    sx={{ maxWidth: '344px', marginLeft: theme.spacing(0), border: 0 }}
                  />
                </Grid>
              ))
            : textAreaConfig.map((field) => (
                <Grid item key={field.id} xs={2} sm={2} md={4}>
                  <Box
                    sx={{
                      ...theme.typography.editableSectionTitle,
                      paddingBottom: '15px',
                      paddingLeft: '10px',
                    }}
                  >
                    {field.label}
                  </Box>
                  <Box
                    sx={{
                      ...theme.typography.bodyRegularSmall,
                      width: '320px',
                      marginLeft: theme.spacing(0),
                      border: 0,
                      paddingLeft: '10px',
                    }}
                  >
                    {field.name === 'noOfStakeholders'
                      ? stakeholderTemporary.noOfEmployees
                      : field.name === 'motivations'
                        ? stakeholderTemporary.motValueDrivers
                        : field.name === 'concerns'
                          ? stakeholderTemporary.barriers
                          : null}
                  </Box>
                </Grid>
              ))}
        </Grid>
      </GeneralOverview>
    </Stack>
  );
}

export default StakeholderOverview;
