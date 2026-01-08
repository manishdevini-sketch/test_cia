// react
import React from 'react';

// @mui
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  useTheme,
  Box,
  Typography,
  Divider,
  IconButton,
} from '@mui/material';

// icons
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import { HelpOutlineOutlined } from '@mui/icons-material';

// stories
import { MultiElementDivider } from 'src/stories/components/MultiElementDivider';
import { FilledButton } from '@/stories/components/Button';
import { Tooltip } from '@/stories/components/Tooltip';

// types
import { IRecommendations } from '@/stories/components/Recommendations/types';

interface IRecommendationsProps {
  recommendations: IRecommendations[];
  visible?: boolean;
  handleRedirect?: (url: string) => void;
  buttonText: string;
}

const iconDefault = (
  <IconButton
    sx={{
      alignItems: 'start',
      '&:hover': {
        backgroundColor: 'transparent',
      },
      padding: 0,
      margin: (theme) => theme.spacing(0, 1),
      '&:focus-visible': {
        outline: (theme) => `2px solid ${theme.newPalette.action.focus}`,
        outlineOffset: (theme) => theme.spacing(0.8),
      },
    }}
  >
    <HelpOutlineOutlined
      sx={{
        color: (theme) => theme.newPalette.texts[35],
        fontSize: (theme) => theme.spacing(2.5),
      }}
    />
  </IconButton>
);

export const Recommendations = ({
  recommendations,
  visible,
  handleRedirect,
  buttonText,
}: IRecommendationsProps) => {
  const [expanded, setExpanded] = React.useState<string | false>(false);
  const theme = useTheme();

  const handleChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };
  const subtaskTitle: { [key: string]: string } = {
    'Assess the Organization with an Outside-In and Inside-Out Scan':
      'Here are some activities that help conduct inside-out and outside-in assessments:',
    '90-Day Activation Plan':
      'Here are the steps to create a 90-day, agile, change activation plan:',
    'Clarify Business Strategy':
      'Here are some activities that can help clarify the business strategy:',
    'Build and Activate Change Champion Network':
      'Here are some of the activities that can help with building and activating Change Champion network:',
    'Draft Leadership and Culture Strategy':
      'Here are some of the activities that can help with drafting leadership and culture strategy:',
    'Leadership Commitments and DNA':
      'Here are some of the activities that can help with getting leadership buy-in:',
  };
  return (
    <div>
      <Box sx={{ paddingTop: theme.spacing(5) }}>
        <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: `-${theme.spacing(1)}` }}>
          <LightbulbOutlinedIcon
            sx={{
              marginRight: theme.spacing(1),
              color: theme.newPalette.texts[20],
              marginBottom: theme.spacing(0.5),
              marginLeft: theme.spacing(1),
            }}
          />
          <Typography
            sx={{
              color: theme.newPalette.texts[20],
              fontSize: theme.spacing(2.25),
              fontWeight: 500,
            }}
          >
            Recommendations
          </Typography>
        </Box>
        <MultiElementDivider title={''} />
        {recommendations.map((accordion, index) => (
          <Box key={`${accordion.title}${index}`} id={`section-${index}`}>
            <Box sx={{ marginBottom: theme.spacing(5), marginTop: `-${theme.spacing(5)}` }}>
              <Accordion
                key={`${accordion.title}${index}`}
                id={`${accordion.title}${index}`}
                expanded={expanded === `${accordion.title}${index}`}
                onChange={handleChange(`${accordion.title}${index}`)}
                sx={{
                  borderBottom: `1px solid ${theme.newPalette.stroke[90]}`,
                  '::before': { display: 'none' },
                  '&.Mui-expanded': {
                    boxShadow: 'none',
                    margin: 0,
                  },
                }}
              >
                <AccordionSummary
                  expandIcon={
                    <ExpandMoreIcon
                      sx={{
                        color: theme.newPalette.neutrals[20],
                        transition: 'color 0.3s ease',
                      }}
                    />
                  }
                  aria-controls={`${`${accordion.title}${index}`}-content`}
                  id={`${`${accordion.title}${index}`}-header`}
                  sx={{
                    padding: `${theme.spacing(1)} ${theme.spacing(4)}`,
                    transition: 'background-color 0.3s ease-in-out',
                    '&.Mui-expanded': {
                      margin: 0,
                    },
                    '& .MuiAccordionSummary-content': {
                      transition: 'margin 0.3s ease-in-out',
                    },
                    '&:hover': {
                      backgroundColor: theme.newPalette.surface[97],
                      '& .MuiSvgIcon-root': {
                        color: theme.newPalette.blue[70],
                      },
                    },
                    '&.Mui-expanded:hover': {
                      backgroundColor: theme.newPalette.common.white,
                    },
                  }}
                >
                  <Typography
                    sx={{
                      width: '80%',
                      flexShrink: 0,
                      ...theme.newTypography.title.h5,
                      color: theme.newPalette.texts[20],
                      fontWeight: 500,
                    }}
                  >
                    {accordion.title}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails
                  sx={{
                    padding: `${theme.spacing(1.5)} ${theme.spacing(9)}`,
                    opacity: expanded ? 1 : 0,
                    transition: 'opacity 0.5s ease',
                  }}
                >
                  {accordion.recommendations.map((recommendation, recIndex) => (
                    <Box
                      key={`${recommendation.title}${recIndex}`}
                      sx={{ paddingBottom: theme.spacing(3), paddingRight: theme.spacing(3) }}
                    >
                      <Typography
                        sx={{
                          ...theme.newTypography.title.h5,
                          color: theme.newPalette.texts[20],
                          paddingBottom: theme.spacing(1.25),
                          fontWeight: 500,
                        }}
                      >
                        {recommendation.title}
                      </Typography>
                      <Typography
                        sx={{
                          ...theme.newTypography.title.h5,
                          color: theme.newPalette.texts[35],
                          paddingBottom: theme.spacing(1),
                          paddingTop: theme.spacing(1),
                          fontWeight: 400,
                        }}
                      >
                        <Typography
                          component="span"
                          sx={{ ...theme.newTypography.title.h5, fontWeight: 500 }}
                        >
                          Description
                        </Typography>
                        : {recommendation.description}
                      </Typography>
                      <Typography
                        sx={{
                          color: theme.newPalette.texts[35],
                          paddingBottom: theme.spacing(1),
                          paddingTop: theme.spacing(1),
                        }}
                      >
                        <Typography
                          component="span"
                          sx={{ ...theme.newTypography.title.h5, fontWeight: 500 }}
                        >
                          Why use it?{' '}
                        </Typography>
                        {recommendation.whyUseIt}
                      </Typography>
                      {recommendation?.longFramedActivities &&
                      recommendation?.longFramedActivities?.length ? (
                        <>
                          <Typography
                            sx={{
                              ...theme.newTypography.title.h5,
                              fontWeight: 500,
                              color: theme.newPalette.texts[35],
                              paddingBottom: theme.spacing(1.5),
                              paddingTop: theme.spacing(1),
                            }}
                          >
                            {subtaskTitle[recommendation.title] ||
                              'Here are some of the activities that can help'}
                          </Typography>

                          <Box component="ul" sx={{ paddingLeft: theme.spacing(3) }}>
                            {recommendation.longFramedActivities?.map((activity) => (
                              <Box
                                component="li"
                                key={activity.label}
                                sx={{ paddingBottom: theme.spacing(1) }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Typography
                                    sx={{
                                      ...theme.newTypography.title.h5,
                                      color: theme.newPalette.texts[35],
                                    }}
                                  >
                                    {activity.label}
                                    <Tooltip
                                      title={
                                        <Typography
                                          sx={{
                                            fontSize: theme.spacing(1.75),
                                            fontWeight: 500,
                                            paddingBottom: theme.spacing(1.5),
                                            color: theme.newPalette.texts[20],
                                          }}
                                        >
                                          {activity.label}
                                        </Typography>
                                      }
                                      description={
                                        <Box
                                          component="ul"
                                          sx={{
                                            paddingLeft: theme.spacing(2),
                                          }}
                                        >
                                          {activity.description.map(
                                            (
                                              desc:
                                                | { subLabel?: string; subDescription?: string }
                                                | string,
                                              index: number
                                            ) => (
                                              <>
                                                {typeof desc === 'string' ? (
                                                  <Typography
                                                    key={`desc-item-${index}`}
                                                    component="li"
                                                    sx={{
                                                      color: theme.newPalette.texts[20],
                                                      fontSize: theme.spacing(1.75),
                                                    }}
                                                  >
                                                    {desc}
                                                  </Typography>
                                                ) : (
                                                  <>
                                                    {desc?.subLabel && (
                                                      <Typography
                                                        key={`subLabel-${index}`}
                                                        sx={{
                                                          color: theme.newPalette.texts[20],
                                                          fontSize: theme.spacing(1.75),
                                                          '&::before': {
                                                            content: '"•"',
                                                            display: 'inline-block',
                                                            width: theme.spacing(2),
                                                          },
                                                        }}
                                                      >
                                                        {desc?.subLabel}
                                                      </Typography>
                                                    )}
                                                    {desc?.subDescription && (
                                                      <Typography
                                                        key={`subDescription-${index}`}
                                                        sx={{
                                                          color: theme.newPalette.texts[20],
                                                          fontSize: theme.spacing(1.75),
                                                          '&::before': {
                                                            content: '"-"',
                                                            display: 'inline-block',
                                                            width: theme.spacing(2),
                                                          },
                                                        }}
                                                      >
                                                        {desc?.subDescription}
                                                      </Typography>
                                                    )}
                                                  </>
                                                )}
                                              </>
                                            )
                                          )}
                                        </Box>
                                      }
                                      placement="right-start"
                                      size="medium"
                                      tooltipSx={{ minWidth: theme.spacing(60) }}
                                    >
                                      {iconDefault}
                                    </Tooltip>
                                  </Typography>
                                </Box>
                              </Box>
                            ))}
                          </Box>
                        </>
                      ) : null}
                      {recommendation?.shortFramedActivities &&
                      recommendation?.shortFramedActivities?.length ? (
                        <>
                          <Typography
                            sx={{
                              ...theme.newTypography.title.h5,
                              fontWeight: 500,
                              color: theme.newPalette.texts[35],
                              paddingBottom: theme.spacing(1.5),
                              paddingTop: theme.spacing(1),
                            }}
                          >
                            {subtaskTitle[recommendation.title] ||
                              'Here are some of the activities that can help'}
                          </Typography>
                          <Box component="ul" sx={{ paddingLeft: theme.spacing(3) }}>
                            {recommendation.shortFramedActivities?.map((activity) => (
                              <Box
                                component="li"
                                key={activity}
                                sx={{ paddingBottom: theme.spacing(1) }}
                              >
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Typography
                                    sx={{
                                      ...theme.newTypography.title.h5,
                                      color: theme.newPalette.texts[35],
                                      fontWeight: 400,
                                    }}
                                  >
                                    {activity}
                                  </Typography>
                                </Box>
                              </Box>
                            ))}
                          </Box>
                        </>
                      ) : null}
                      {visible ? (
                        <Box
                          sx={{
                            textAlign: 'right',
                            display: 'flex',
                            justifyContent: 'end',
                            marginTop: theme.spacing(1.5),
                          }}
                        >
                          <FilledButton
                            onClick={() => handleRedirect?.(recommendation?.link)}
                            endIcon={'mdi:arrow-forward'}
                            size={'small'}
                          >
                            {buttonText}
                          </FilledButton>
                        </Box>
                      ) : null}
                      {recIndex < accordion.recommendations.length - 1 && (
                        <Divider
                          sx={{
                            marginTop: theme.spacing(3),
                            width: `calc(100% + ${theme.spacing(3)})`,
                          }}
                        />
                      )}
                    </Box>
                  ))}
                </AccordionDetails>
              </Accordion>
            </Box>
          </Box>
        ))}
      </Box>
    </div>
  );
};
