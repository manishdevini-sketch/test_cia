'use client';

// mui
import { Box, IconButton, Stack, styled, SxProps, Typography, useTheme } from '@mui/material';

// icons
import AddIcon from 'src/icons/addIcon';

export interface IElementsData {
  title: string;
  onClick?: () => void;
}

export interface DropdownElementProps {
  title?: string;
  placement?: 'left' | 'right';
  sx?: SxProps;
  // eslint-disable-next-line react/no-unused-prop-types
  isOpen: boolean;
  showPlusIcon?: boolean;
  elementsData?: IElementsData[];
}

const ElementBox = styled(Box)(({ theme }) => ({
  position: 'relative',
  borderRadius: theme.spacing(1),
}));

export const ActionsDropdownElement = (props: DropdownElementProps) => {
  const { title, placement = 'right', sx, showPlusIcon = true, elementsData = [] } = props;

  const theme = useTheme();

  return (
    <ElementBox>
      <Stack
        direction="column"
        rowGap={2}
        sx={{
          backgroundColor: theme.newPalette.surface[96],
          borderRadius:
            placement === 'right' ? theme.spacing(1, 0, 1, 1) : theme.spacing(0, 1, 1, 1),
          padding: theme.spacing(2),
          right: placement === 'right' ? 0 : 'auto',
          left: placement === 'left' ? 0 : 'auto',
          alignItems: 'flex-start',
          justifyContent: 'center',
          position: 'absolute',
          top: 0,
          zIndex: 10,
          width: 400,
          ...sx,
        }}
      >
        <Typography
          variant="dropdownElementTitleFont"
          sx={{
            fontFamily: theme.typography.fontFamily,
            color: theme.palette.cmp.grey,
          }}
        >
          {title}
        </Typography>
        <Stack direction="column" sx={{ width: '100%' }}>
          {elementsData.map((element, index) => (
            <IconButton
              // eslint-disable-next-line react/no-array-index-key
              key={index}
              onClick={element.onClick || (() => {})}
              sx={{
                height: 36,
                padding: theme.spacing(0.5, 1),
                justifyContent: 'left',
                ':focus-visible': theme.accessibility.focusVisible(),
                '&:hover': {
                  backgroundColor: theme.palette.cmp.primaryNeutral90,
                },
                borderRadius: theme.spacing(0.5),
              }}
            >
              <Stack
                direction="row"
                justifyContent={showPlusIcon ? 'space-between' : 'flex-start'}
                alignItems="center"
              >
                <Typography
                  sx={{
                    fontFamily: theme.typography.fontFamily,
                    fontWeight: theme.typography.fontWeightNormal,
                    ...theme.newTypography.body.regular.m,
                    color: theme.palette.grey[850],
                    textAlign: 'left',
                  }}
                >
                  {element.title}
                </Typography>
                {showPlusIcon ? (
                  <AddIcon color={theme.palette.grey[850]} width="14" height="14" />
                ) : null}
              </Stack>
            </IconButton>
          ))}
        </Stack>
      </Stack>
    </ElementBox>
  );
};
