// @mui
import { Box, List, ListItem, Stack, Typography, useTheme } from '@mui/material';

// components
import {
  InfoModal,
  InfoModalContent,
  InfoModalHeader,
} from 'src/stories/components/InfoModal/InfoModal';

// mock
import { cIInfoModalData, customNote } from 'src/_cmp_static';

export const CISummary = () => {
  const theme = useTheme();
  return (
    <InfoModal isCISummary>
      <Stack rowGap={3.75} sx={{ width: '100%', height: '536px', gap: '24px' }}>
        <InfoModalHeader>
          <Typography gap={2} sx={theme.typography.infoModalHeadline}>
            {cIInfoModalData?.cISummaryInfo?.intro}
          </Typography>
        </InfoModalHeader>
        <InfoModalContent>
          <Stack
            direction="column"
            rowGap={2}
            sx={{
              paddingRight: '10px',
              maxHeight: '477px',
              overflowY: 'auto',

              '&::-webkit-scrollbar': {
                width: '8px',
                height: '228px',
                borderRadius: '8px',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: theme.palette.cmp.divider,
                borderRadius: theme.spacing(1),
              },
            }}
          >
            <Typography sx={{ pr: 2, fontSize: '20px', lineHeight: '160%' }}>
              {cIInfoModalData?.cISummaryInfo?.description
                .split(/(average impact of individual change impacts)/g)
                .map((part, index) =>
                  part === 'average impact of individual change impacts' ? (
                    <Box
                      key={index}
                      component="span"
                      sx={{
                        fontWeight: 500,
                      }}
                    >
                      {part}
                    </Box>
                  ) : (
                    part
                  )
                )}
            </Typography>

            <Stack>
              {cIInfoModalData?.cISummaryInfo?.data.map((data) => (
                <Stack key={data.id} direction="column" rowGap={1}>
                  <Typography
                    sx={{
                      ...theme.typography.headlineLabelMediumMedium,
                      fontSize: '20px',
                      lineHeight: '180%',
                      marginBottom: '5px',
                    }}
                  >
                    {data.title}{' '}
                    {data.title === 'Note:' ? (
                      <Typography
                        sx={{
                          ...theme.typography.infoModalDetail,
                          fontSize: '20px',
                          lineHeight: '180%',
                        }}
                      >
                        Values are rounded for display purposes. Actual values are used internally
                        for accurate categorization.{' '}
                      </Typography>
                    ) : null}
                  </Typography>
                  <List sx={{ listStyleType: 'disc', pl: 3 }}>
                    {data?.list?.map((item) => (
                      <ListItem
                        key={`InfoModal-${crypto.randomUUID()}`}
                        sx={{ display: 'list-item', padding: 0 }}
                      >
                        <Typography
                          sx={{
                            ...theme.typography.infoModalDetail,
                            fontSize: '20px',
                            lineHeight: '180%',
                          }}
                        >
                          {item.level && (
                            <Box
                              component="span"
                              sx={{
                                ...theme.typography.infoModalLevel,
                                fontSize: '20px',
                                fontWeight: 500,
                                lineHeight: '180%',
                              }}
                            >
                              {item?.level}{' '}
                            </Box>
                          )}
                          {item.detail
                            .split(
                              /(adjust dynamically|comparative overview|average impact scores|list of changes impacting the category|which areas are most affected|Scores recalculate dynamically when filters are applied,|relative impact within the selected stakeholders.|Darker shades = higher impact|suggested actions based on the average impact score)/g
                            )
                            .map((part, index) =>
                              [
                                'adjust dynamically',
                                'comparative overview',
                                'average impact scores',
                                'list of changes impacting the category',
                                'which areas are most affected',
                                'Scores recalculate dynamically when filters are applied,',
                                'relative impact within the selected stakeholders.',
                                'Darker shades = higher impact',
                                'suggested actions based on the average impact score',
                              ].includes(part) ? (
                                <Box
                                  key={index}
                                  component="span"
                                  sx={{ fontWeight: 500, lineHeight: '180%' }}
                                >
                                  {part}
                                </Box>
                              ) : (
                                part
                              )
                            )}
                        </Typography>
                      </ListItem>
                    ))}
                  </List>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </InfoModalContent>
      </Stack>
    </InfoModal>
  );
};
