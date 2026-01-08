'use client';

// react
import { useEffect, useState } from 'react';

// redux
import { useSelector, useDispatch } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// mui
import {
  Avatar,
  Box,
  Grid,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

// component
import MyAvatar from '@/stories/components/Avatar/MyAvatar';
import { Iconify } from '@/stories/components/Iconify';

// types
import { VaChatAccessDimension } from 'src/redux/slices/cid';

// static
import { introMessagePrompt, welcomeGreeting } from 'src/_cmp_static';

// auth
import { getAccountName } from 'src/auth/msal';

// hooks
import useAvatarImage from 'src/hooks/useAvatarImage';
import useVAChat from 'src/hooks/useVAChat';

// constants
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

// icons
import CloseIcon from '@mui/icons-material/Close';
import { setIsCardFocused, setShowHelpSection } from 'src/redux/slices/conversationStarter';

export interface Suggestion {
  text: string;
  isBackendRequest?: boolean;
  accessDimension?: VaChatAccessDimension;
  category?: DiscoverabilityCategory;
}

export interface CardStarterProps {
  id: string;
  icon: string;
  intent: string;
  description: string;
  prompt: string;
  suggestionList?: Suggestion[]; // suggestionList as an object
  keyword?: string;
  cardCategory?: DiscoverabilityCategory;
  displayName?: string;
}

interface CardButtonProps {
  heading: string;
  description: string;
  icon: string;
  disabled?: boolean;
  onClick: () => void;
  tabIndex?: number;
}

const CardButton = ({
  heading,
  description,
  icon,
  disabled = false,
  onClick,
  tabIndex,
}: CardButtonProps) => {
  const theme = useTheme();

  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const isComingSoonCard = heading == 'Coming soon';

  useEffect(() => {
    if (disabled && (isPressed || isHovered)) {
      setIsHovered(false);
      setIsPressed(false);
    }
  }, [disabled]);

  const baseWhiteColor = theme.newPalette.common.white;
  const headingBaseColor = theme.newPalette.blue[disabled && !isComingSoonCard ? 80 : 40];
  const neutralBaseColor = theme.newPalette.neutrals[disabled && !isComingSoonCard ? 60 : 20];

  const headingColor = isHovered || isPressed ? baseWhiteColor : headingBaseColor;
  const iconColor = isHovered || isPressed ? baseWhiteColor : neutralBaseColor;
  const descriptionColor = isHovered || isPressed ? baseWhiteColor : neutralBaseColor;

  return (
    <Stack
      tabIndex={tabIndex}
      direction="column"
      alignItems="flex-start"
      justifyContent="flex-start"
      rowGap={1}
      sx={{
        padding: theme.spacing(3),
        background: isComingSoonCard
          ? theme.newPalette.surface[95]
          : isPressed
            ? theme.newPalette.blue[40]
            : theme.newPalette.common.white,
        borderRadius: 2,
        height: { xl: 166, lg: 158, xs: 260 },
        minHeight: { xl: 166, lg: 158, xs: 260 },
        cursor: disabled ? 'default' : 'pointer',
        ...(disabled
          ? {}
          : {
              ':hover': {
                backgroundColor: theme.newPalette.primary.main,
                '& .icon': {
                  color: baseWhiteColor, // Change icon color to white on hover
                },
                '& .new-icon-card': {
                  backgroundColor: baseWhiteColor, // Change icon color to white on hover
                }
              },
              '& .icon': {
                height: '26px',
                maxWidth: '61px',
                color: heading == 'Summarize impacts' ? 'black' : null,
              },
              ':focus-within': {
                outline: 'none',
                backgroundColor: theme.newPalette.primary.main,
                '& .icon': {
                  color: baseWhiteColor, // Change icon color to white on hover
                },
                '& p': {
                  color: baseWhiteColor,
                },
              },
              ':active': {
                backgroundColor: theme.newPalette.blue[40],
              },
            }),
      }}
      onClick={disabled ? undefined : onClick}
      onMouseEnter={disabled ? undefined : () => setIsHovered(true)}
      onMouseLeave={disabled ? undefined : () => setIsHovered(false)}
      onMouseDown={disabled ? undefined : () => setIsPressed(true)}
      onMouseUp={disabled ? undefined : () => setIsPressed(false)}
      onKeyDown={(e) => {
        if (!disabled && (e.key === ' ' || e.key === 'Enter')) {
          setIsPressed(true);
          onClick();
        }
      }}
      onKeyUp={disabled ? undefined : () => setIsPressed(false)}
      onBlur={disabled ? undefined : () => setIsPressed(false)}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ width: '100%' }}
      >
        <Typography
          sx={{
            ...theme.vaTypography.title.h4.regular,
            fontWeight: 500,
            color: headingColor,
          }}
        >
          {heading}
        </Typography>
        {heading==='Summarize impacts' ?   <Box
        className='new-icon-card'
          sx={{
             fontSize: '14px',
            fontWeight:500,
            ':hover': {
                backgroundColor: theme.newPalette.common.white,

              },
            borderRadius: '5px',
            width: heading == 'Summarize impacts' ? 61 :20 ,
            height: heading == 'Summarize impacts' ? 26 :20 ,
            backgroundColor: '#D3CCFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
      <p style={{ color: 'black' }}>NEW</p>
        </Box>:
        <Box
          sx={{
            width: 20,
            height: 20,
            color: iconColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Iconify
            className="icon"
            sx={{
              width: 20,
              height: 20,
              color: theme.newPalette.neutrals[95],
            }}
            icon={icon}
          />
        </Box>}
      </Stack>
   {  heading==='Summarize impacts'? <Typography
        sx={{
          ...theme.vaTypography.bodyS.regular,
          color: descriptionColor,
        }}
      >
       <p>Understand change impact themes and what stakeholders should know, feel,</p>
       <p>and do to support successful change.</p>
      </Typography>: <Typography
        sx={{
          ...theme.vaTypography.bodyS.regular,
          color: descriptionColor,
        }}
      >
        {description}
      </Typography>}
    </Stack>
  );
};

interface HelpSectionProps {
  cards: CardStarterProps[];
  handleOnPrompt: (prompt: { prompt: string }) => void;
  onClick: (card: CardStarterProps) => void;
  isCardStarter?: boolean;
  handleShowHelpSection?: () => void;
}
export const HelpSection = ({
  cards,
  handleOnPrompt,
  onClick,
  isCardStarter,
  handleShowHelpSection,
}: HelpSectionProps) => {
  const theme = useTheme();
  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);
  const { sessionId } = appInsightSessionData.appInsightSession;
  const { isLoading, isWriting } = useVAChat(sessionId);
  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  const dispatch = useDispatch();

  // Split the cards into two rows
  return (
    <Stack direction="column" rowGap={isCardStarter ? 4 : 2.75}>
      {isCardStarter ? (
        <Stack sx={{ width: '100%', position: 'relative' }}>
          <Typography
            sx={{
              textTransform: 'none',
              color: theme.newPalette.neutrals[20],
              ...theme.newTypography.title.h5,
            }}
          >
            {introMessagePrompt.cardStarter}
          </Typography>
          <IconButton
            aria-label="Close help section"
            onClick={handleShowHelpSection}
            sx={{
              position: 'absolute',
              right: 0,
              top: -4,
              padding: 0,
              '&:hover': {
                backgroundColor: 'transparent', // 👈 remove hover bg
              },
              color: theme.newPalette.neutrals[20],
            }}
          >
            <CloseIcon sx={{ width: 32, height: 32 }} />
          </IconButton>
        </Stack>
      ) : (
        <Typography
          sx={{
            textTransform: 'none',
            color: theme.newPalette.neutrals[20],
            ...theme.newTypography.title.h5,
          }}
        >
          {introMessagePrompt.helpMessage}
        </Typography>
      )}

      <Grid container spacing={1.25}>
        {cards.map((card, index) => {
          const isComingSoonCard = card.intent === 'Coming soon';
          const gridSize = cards.length === 2 ? 6 : 4;
          return (
            <Grid item xs={12} sm={gridSize} key={card.id}>
              <CardButton
                tabIndex={index + 1}
                heading={card.intent}
                description={card.description}
                icon={card.icon}
                onClick={() => {
                  if (card.suggestionList && Object.keys(card.suggestionList).length > 0) {
                    onClick(card);
                  } else {
                    handleOnPrompt({ prompt: card.prompt });
                    dispatch(setIsCardFocused(false));
                    dispatch(setShowHelpSection(false));
                  }
                }}
                disabled={isLoading || isWriting || isComingSoonCard}
              />
            </Grid>
          );
        })}
      </Grid>
    </Stack>
  );
};

const DescriptionSection = () => {
  const theme = useTheme();

  const introMessage = introMessagePrompt.introMessage;
  const splitBoldContent = introMessage.split('{bold}');
  const children = [
    splitBoldContent[0],
    <Stack
      key={'intro-bold-key'}
      sx={{
        ...theme.vaTypography.bodyM.regular,
        fontWeight: theme.newTypography.fontWeightMedium,
        color: theme.newPalette.neutrals[20],
        display: 'inline-block',
        ml: 0.5,
      }}
    >
      {introMessagePrompt.boldText}
    </Stack>,
  ];

  const splitIconContent = splitBoldContent[1].split('{icon}');
  children.push(
    splitIconContent[0],
    <Iconify
      key={'intro-icon-key'}
      icon={introMessagePrompt.icon}
      sx={{ ...introMessagePrompt.iconSx, margin: theme.spacing(0, 0.5) }}
    />,
    splitIconContent[1]
  );

  return (
    <Stack
      sx={{ ...theme.vaTypography.bodyM.regular, color: theme.newPalette.neutrals[20] }}
      gap={3}
    >
      <Box display="flex" alignItems="center">
        {children}
      </Box>
    </Stack>
  );
};

const GreetingSection = () => {
  const theme = useTheme();
  const currentHours = new Date().getHours();
  const name = getAccountName();
  const { imageInitial, imageUrl } = useAvatarImage();

  const getSalutation = (hours): string => {
    if (hours < 12 && hours >= 5) {
      return welcomeGreeting.GOOD_MORNING;
    }
    if (hours >= 12 && hours < 18) {
      return welcomeGreeting.GOOD_AFTERNOON;
    }
    return welcomeGreeting.GOOD_EVENING;
  };

  return (
    <Stack flexDirection="row" gap={1} alignItems={'center'} sx={{ flexWrap: 'wrap' }}>
      <Typography
        sx={{ ...theme.vaTypography.title.h1.regular, color: theme.newPalette.neutrals[20] }}
      >
        {`${getSalutation(currentHours)},`}
      </Typography>
      <Typography
        sx={{
          ...theme.vaTypography.title.h1.medium,
          backgroundColor: theme.newPalette.neutrals[90],
          color: theme.newPalette.neutrals[20],
          borderRadius: '12px',
          padding: theme.spacing(0, 1),
        }}
      >
        {name}!
      </Typography>
      <Box>
        {imageUrl?.toString() ? (
          <MyAvatar src={imageUrl?.toString()} />
        ) : (
          <Avatar sx={{ width: theme.spacing(5.5), height: theme.spacing(5.5) }}>
            {imageInitial || ''}
          </Avatar>
        )}
      </Box>
    </Stack>
  );
};

interface IntroMessageProps {
  cards: CardStarterProps[];
  handleNewPrompt: (prompt: { prompt: string }) => void;
  onClick: (card: CardStarterProps) => void;
  handleShowHelpSection?: () => void;
}

const IntroMessage = ({
  cards,
  handleNewPrompt,
  onClick,
  handleShowHelpSection,
}: IntroMessageProps) => {
  const theme = useTheme();

  let rowGap;
  if (theme.breakpoints.up('xl')) {
    rowGap = 4.375;
  } else if (theme.breakpoints.up('lg')) {
    rowGap = 5.5;
  } else if (theme.breakpoints.up('xs')) {
    rowGap = 4;
  }

  const hasTwoCards = cards.length === 2;
  const lgHeight = hasTwoCards ? '534px' : '712px';
  const xlHeight = hasTwoCards ? '528px' : '704px';
  const xsHeight = hasTwoCards ? '637px' : '850px';

  return (
    <Stack
      direction="column"
      rowGap={rowGap}
      sx={{
        backgroundColor: theme.newPalette.surface[97],
        width: '100%',
        padding: {
          xl: theme.spacing(9, 13.75),
          lg: theme.spacing(8, 11.25),
          md: theme.spacing(7, 11.25),
        },
        borderRadius: 4,
        [theme.breakpoints.up('lg')]: {
          width: '1070px',
          height: lgHeight,
        },
        [theme.breakpoints.up('xl')]: {
          width: '1310px',
          height: xlHeight,
        },
        [theme.breakpoints.up('xs')]: {
          width: '800px',
          height: xsHeight,
        },
      }}
    >
      <GreetingSection />
      <DescriptionSection />
      <HelpSection
        cards={cards}
        handleOnPrompt={handleNewPrompt}
        onClick={onClick}
        handleShowHelpSection={handleShowHelpSection}
      />
    </Stack>
  );
};

export default IntroMessage;
