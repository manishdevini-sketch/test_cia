/* eslint-disable react/no-array-index-key */

'use client';

// third party libraries
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import DOMPurify from 'dompurify';

// React
import { ReactElement, useRef, useState } from 'react';

// mui
import {
  Box,
  Typography,
  useTheme,
  Stack,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  CardHeader,
  CardContent,
  Autocomplete,
  TextField,
  InputAdornment,
  styled,
  SvgIcon,
  Grid,
  IconButton,
  useMediaQuery,
  SxProps,
} from '@mui/material';

// components
import CategoryCard from 'src/stories/components/Card/CategoryCard';
import { MultiElementDivider } from 'src/stories/components/MultiElementDivider';
import PageMotion from 'src/stories/components/Motion/PageMotion';
import { OutlinedButton } from 'src/stories/components/Button';
import { Iconify } from 'src/stories/components/Iconify';
import Popper, { PopperProps } from '@mui/material/Popper';

// static
import { MotionHierarchy } from 'src/_cmp_static';
import {
  faqTitle,
  faqDescription,
  faqBrowse,
  faqContactTitle,
  faqContactDescription,
  faqContactButton,
  faqs,
} from 'src/_cmp_static/_faqs';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

// icons
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';

// constant
import { SCREEN_WIDTHS } from 'src/layouts/global';

const StyledIconify = styled(Iconify)(({ theme }) => ({
  color: theme.palette.cmp.iconDarkGrey,
  fontFamily: theme.typography.fontFamily,
  fontSize: theme.spacing(3),
  transformOrigin: 'center',
}));

type FaqOptions = {
  question: string;
  answer: string;
}[];

// For styling autocomplete popper
const CustomPopper: React.FC<PopperProps> = ({ style, ...props }) => (
  <Popper
    keepMounted
    {...props}
    style={{ ...style }}
    sx={{
      paddingTop: '3px',
      '& .MuiPaper-root': {
        padding: '8px 20px',
      },
      '& .MuiAutocompleteListbox-root li': {
        color: 'red',
        strong: {
          fontWeight: 600,
          color: 'red',
        },
      },
    }}
  >
    {props.children}
  </Popper>
);

const BlueWrapper = ({ children, sx }: { children: ReactElement; sx?: SxProps }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        background: theme.newPalette.blue[90],
        width: '100vw',
        marginLeft: 'calc(-50vw + 50%)',
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

const PageContent = () => {
  const theme = useTheme();
  const scrollRef = useRef<HTMLDivElement>(null);
  const isLGDown = useMediaQuery(theme.breakpoints.down('lg'));

  const [expanded, setExpanded] = useState<string | false>(false);
  const [inputValue, setInputValue] = useState('');

  const faqFlatMap = faqs.flatMap((faq) => faq.faqData);
  const { handleEmailClick } = useContactSupport();

  const borderColor = theme.newPalette.neutrals[60];
  const borderStyle = `${theme.spacing(0.125)} solid ${borderColor}`;
  const breakpointsStyle = {
    [theme.breakpoints.up('lg')]: {
      width: SCREEN_WIDTHS.XL,
    },
    [theme.breakpoints.down('lg')]: {
      width: SCREEN_WIDTHS.MD,
    },
    [theme.breakpoints.only('lg')]: {
      width: SCREEN_WIDTHS.LG,
    },
    margin: '0 auto',
  };

  // handles expanded state of accordions
  const handleChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  // handles input state
  const handleInputChange = (event, newInputValue) => {
    setInputValue(newInputValue);
  };

  // Display options based on search input
  const filterOptions = (
    options: FaqOptions,
    { inputValue: newInputValue }: { inputValue: string }
  ) => {
    if (inputValue.length >= 2) {
      return options.filter((option: { answer: string; question: string }) => {
        const inputWords = newInputValue.toLowerCase().split(' ');
        return inputWords.every(
          (word) =>
            option.answer.toLowerCase().includes(word) ||
            option.question.toLowerCase().includes(word)
        );
      });
    }
    return [];
  };

  // handles category click and scrolling to the section
  const handleCategoryClick = (index: number) => {
    const sectionId = `section-${index}`;
    const sectionElement = document.getElementById(sectionId);
    if (sectionElement) {
      const offset = sectionElement.offsetTop - 170;

      // timeout to set the focus on the first accordion in the section
      window.scrollTo({ top: offset, behavior: 'smooth' });
      setTimeout(() => {
        const firstAccordionElement = sectionElement.querySelector(
          '.MuiAccordionSummary-root'
        ) as HTMLElement;
        if (firstAccordionElement) {
          firstAccordionElement.focus();
        }
      }, 1000);
    }
  };

  // handles option selected and scrolling to the section
  const handleOptionSelected = (questionId: string) => {
    const questionElement = document.getElementById(questionId);
    if (questionElement) {
      const firstAccordionElement = questionElement?.querySelector('.MuiAccordionSummary-root')?.id;
      const idCharacters = firstAccordionElement?.substring(5);
      const targetAccordion = `panel${idCharacters}`;
      setExpanded(targetAccordion);

      // timeout to account for the open accordion collapsing before the scroll starts
      setTimeout(() => {
        const offset = questionElement.offsetTop - 140;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }, 500);
    }
  };
  const scrollLeft = () => {
    if (scrollRef && scrollRef.current) {
      if (scrollRef.current) {
        scrollRef.current.scrollBy({ left: -300, behavior: 'smooth' });
      }
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 300, behavior: 'smooth' });
    }
  };
  // generating unique id for keys
  let idCounter = 0;

  function generateUniqueId() {
    return `id-${idCounter++}`;
  }

  return (
    <>
      <BlueWrapper sx={{ paddingBottom: theme.spacing(2) }}>
        <Grid
          container
          rowSpacing={3}
          pt={15}
          sx={{
            ...breakpointsStyle,
          }}
        >
          <Grid item xl={9} lg={11} md={12}>
            <Typography
              sx={{
                [theme.breakpoints.up('md')]: {
                  ...theme.typography.titleH1,
                },
                [theme.breakpoints.down('lg')]: {
                  ...theme.typography.titleH2,
                },
                color: theme.newPalette.texts[20],
              }}
            >
              {faqTitle}
            </Typography>
          </Grid>
          <Grid item xl={9} lg={11} md={12}>
            <Typography
              sx={{
                [theme.breakpoints.up('md')]: {
                  ...theme.typography.titleH3,
                },
                [theme.breakpoints.down('lg')]: {
                  ...theme.typography.titleH4,
                },
                color: theme.newPalette.texts[20],
              }}
            >
              {faqDescription}
            </Typography>
          </Grid>
        </Grid>
      </BlueWrapper>

      <BlueWrapper
        sx={{
          position: 'sticky',
          top: '80px',
          zIndex: 3,
        }}
      >
        <Grid
          container
          sx={{
            ...breakpointsStyle,
            padding: theme.spacing(2, 0),
          }}
        >
          <Grid item xl={8} lg={10} md={12}>
            <Autocomplete
              options={faqFlatMap}
              forcePopupIcon={false}
              inputValue={inputValue}
              clearOnEscape
              disableClearable
              noOptionsText={
                inputValue.length >= 2 &&
                'Your keyword search delivered zero matches. Try again with different key words.'
              }
              getOptionLabel={(option) => {
                if (typeof option === 'string') {
                  return option;
                }
                return option.question;
              }}
              filterOptions={inputValue.length >= 2 ? filterOptions : undefined}
              onInputChange={handleInputChange}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  handleOptionSelected(inputValue);
                }
                if (event.key === 'Escape') {
                  setInputValue('');
                }
              }}
              onChange={(event, value) => {
                handleOptionSelected(value?.question ?? '');
              }}
              PopperComponent={CustomPopper}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Search"
                  variant="outlined"
                  sx={{
                    boxShadow: 'none',
                    backgroundColor: theme.newPalette.common.white,
                    height: '100%',
                    border: borderStyle,
                    borderRadius: theme.spacing(3),
                    '.MuiInputBase-root': { padding: 0 },
                    '.MuiOutlinedInput-root .MuiAutocomplete-input': {
                      padding: theme.spacing(1.5, 0),
                    },
                    '.MuiOutlinedInput-notchedOutline': {
                      border: 'none',
                      padding: 0,
                      top: '-0.1px',
                    },
                    pointerEvents: 'auto',
                    opacity: 1,
                    padding: 0,
                    ...(inputValue && {
                      boxShadow: `0 0 0 ${theme.spacing(0.375)} ${theme.palette.cmp.lightBlue[200]}`,
                    }),
                    '& .MuiInputBase-input': {
                      fontSize: theme.spacing(1.75),
                      color: theme.palette.grey[1500],
                    },
                    input: {
                      '&::placeholder': {
                        color: theme.palette.grey[1700],
                        fontSize: theme.spacing(1.75),
                      },
                    },
                    '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
                      outline: `1px solid ${theme.newPalette.blue[50]}`,
                      borderRadius: theme.spacing(3),
                    },
                  }}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <InputAdornment position="start" sx={{ marginLeft: theme.spacing(1.5) }}>
                        <SvgIcon>{<StyledIconify icon={'ic:baseline-search'} />}</SvgIcon>
                      </InputAdornment>
                    ),
                    endAdornment:
                      inputValue?.length > 0 ? (
                        <InputAdornment
                          position="end"
                          onClick={() => setInputValue('')}
                          sx={{ cursor: 'pointer', marginRight: theme.spacing(1.5) }}
                        >
                          <SvgIcon>
                            <StyledIconify
                              icon={'ic:baseline-clear'}
                              sx={{ color: theme.newPalette.texts[35] }}
                            />
                          </SvgIcon>
                        </InputAdornment>
                      ) : null,
                  }}
                />
              )}
              renderOption={(props, option) => {
                const { ...optionProps } = props;
                const matches = match(option.question, inputValue, {
                  insideWords: true,
                  requireMatchAll: true,
                });
                const parts = parse(option.question, matches);
                return (
                  <li {...optionProps} key={option.question}>
                    <div>
                      {parts.map((part, index) => (
                        <span
                          key={generateUniqueId()}
                          style={{
                            fontWeight: part.highlight ? 700 : 400,
                          }}
                        >
                          {part.text}
                        </span>
                      ))}
                    </div>
                  </li>
                );
              }}
              sx={{
                '.MuiPopper-root': {
                  borderRadius: theme.spacing(1),
                },
              }}
            />
          </Grid>
        </Grid>
      </BlueWrapper>

      {/* categories */}
      <BlueWrapper sx={{ padding: theme.spacing(5.5, 0, 7.5, 0) }}>
        <Stack
          gap={3}
          sx={{
            ...breakpointsStyle,
          }}
        >
          <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
            <Typography
              sx={{
                ...theme.typography.titleH3,
              }}
            >
              Categories
            </Typography>
            {isLGDown && (
              <Box
                alignItems={'center'}
                sx={{
                  display: 'flex',
                  height: '32px',
                }}
              >
                <IconButton
                  sx={{
                    padding: theme.spacing(1),
                    ':focus-visible': {
                      backgroundColor: theme.newPalette.surface[90],
                    },
                  }}
                  onClick={scrollLeft}
                >
                  <ArrowBackIos sx={{ fontSize: 16 }} />
                </IconButton>
                <IconButton
                  sx={{
                    padding: theme.spacing(1),
                    ':focus-visible': {
                      backgroundColor: theme.newPalette.surface[90],
                    },
                  }}
                  onClick={scrollRight}
                >
                  <ArrowForwardIos sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
            )}
          </Stack>

          {/* card categories */}
          <Box sx={{ position: 'relative', width: '100%', overflow: 'hidden' }}>
            <Box
              ref={scrollRef}
              sx={{
                display: 'flex',
                overflowX: 'auto',
                scrollBehavior: 'smooth',
                '&::-webkit-scrollbar': { display: 'none' },
              }}
            >
              <Stack columnGap={1} direction={'row'}>
                {faqs.map((faq, index) => (
                  <CategoryCard
                    key={generateUniqueId()}
                    handleClick={() => handleCategoryClick(index)}
                    cardData={{
                      title: faq.title,
                      description: faq.description,
                      pillText: 'Go to category',
                    }}
                    icon={faq.icon}
                    sx={{
                      borderRadius: theme.spacing(4),
                      [theme.breakpoints.up('xl')]: {
                        width: theme.spacing(40),
                      },
                      [theme.breakpoints.down('xl')]: {
                        width: theme.spacing(32.5),
                      },
                    }}
                  />
                ))}
              </Stack>
              {/* </Grid> */}
            </Box>
          </Box>
        </Stack>
      </BlueWrapper>

      {/* FAQs */}
      <Box
        sx={{
          justifyContent: 'center',
          alignContent: 'center',
          paddingTop: theme.spacing(10),
        }}
      >
        <PageMotion id={'faq-page-motion'} index={MotionHierarchy.MAIN_CONTENT}>
          <Box
            sx={{
              ...breakpointsStyle,
              textAlign: 'left',
            }}
          >
            <Box
              sx={{
                paddingRight: theme.spacing(56.25),
                textWrap: 'nowrap',
              }}
            >
              <Typography
                sx={{
                  [theme.breakpoints.up('md')]: {
                    ...theme.typography.titleH2,
                  },
                  [theme.breakpoints.down('lg')]: {
                    ...theme.typography.titleH3,
                  },
                  color: theme.newPalette.texts[20],
                }}
              >
                {faqBrowse}
              </Typography>
            </Box>
            <Box sx={{ paddingTop: theme.spacing(5) }}>
              {faqs.map((faq, index) => (
                <Box key={generateUniqueId()} id={`section-${index}`}>
                  <MultiElementDivider title={faq.title} icon={faq.icon} sx={{ marginLeft: 0 }} />

                  <Box sx={{ marginBottom: theme.spacing(15), marginTop: `-${theme.spacing(5)}` }}>
                    {faq.faqData.map((faqItem, faqIndex) => (
                      <Accordion
                        key={generateUniqueId()}
                        id={faqItem.question}
                        expanded={expanded === `panel${index}-${faqIndex}`}
                        onChange={handleChange(`panel${index}-${faqIndex}`)}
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
                                color:
                                  expanded === `panel${index}-${faqIndex}`
                                    ? theme.newPalette.blue[70]
                                    : theme.newPalette.neutrals[20],
                                transition: 'color 0.3s ease',
                              }}
                            />
                          }
                          aria-controls={`panel${index}-${faqIndex}`}
                          id={`panel${index}-${faqIndex}`}
                          sx={{
                            padding: `${theme.spacing(1.5)} ${theme.spacing(4)}`,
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
                            }}
                          >
                            {faqItem.question}
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails
                          sx={{
                            padding: `0 ${theme.spacing(4)} ${theme.spacing(3)} ${theme.spacing(4)}`,
                            opacity: expanded ? 1 : 0,
                            transition: 'opacity 0.5s ease',
                          }}
                        >
                          <Typography
                            sx={{
                              color: theme.newPalette.texts[35],
                              'ol, ul': {
                                listStylePosition: 'inside',
                                lineHeight: '1.5',
                              },
                              'ol li::marker': { fontWeight: 600 },
                              ...theme.newTypography.faq.answer,
                              width: '95%',
                            }}
                            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(faqItem.answer) }}
                          />
                        </AccordionDetails>
                      </Accordion>
                    ))}
                  </Box>
                </Box>
              ))}
            </Box>

            <Stack
              direction="column"
              rowGap={2}
              sx={{
                ...theme.newTypography.title.h2,
                backgroundColor: theme.newPalette.surface[97],
                padding: theme.spacing(5),
                borderRadius: theme.spacing(3),
                minHeight: theme.spacing(30),
              }}
            >
              <CardHeader
                sx={{
                  color: theme.newPalette.neutrals[20],
                  padding: 0,
                }}
              />
              {faqContactTitle}
              <CardContent
                sx={{
                  ...theme.newTypography.title.h4,
                  padding: 0,
                  marginBottom: theme.spacing(4),
                }}
              >
                {faqContactDescription}
              </CardContent>
              <OutlinedButton
                onClick={handleEmailClick}
                sx={{
                  backgroundColor: theme.newPalette.neutrals[20],
                  color: theme.newPalette.common.white,
                  border: 0,
                  fontSize: theme.spacing(2),
                  width: 'fit-content',
                }}
              >
                {faqContactButton}
              </OutlinedButton>
            </Stack>
          </Box>
        </PageMotion>
      </Box>
    </>
  );
};

export default PageContent;
