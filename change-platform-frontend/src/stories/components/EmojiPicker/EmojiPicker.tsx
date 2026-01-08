'use client';

// react
import { useEffect, useRef, useState } from 'react';

// emoji
import data from '@emoji-mart/data';
import { Picker, Emoji, PickerStyles, Data } from 'emoji-mart';

// @mui
import {
  SxProps,
  Box,
  IconButton,
  ClickAwayListener,
  Paper,
  GlobalStyles,
  useTheme,
  hexToRgb,
  Theme,
} from '@mui/material';

// redux
import { dispatch } from 'src/redux/store';
import {
  onAddEmojiReaction as NoteAddEmoji,
  onAddCommentReaction as NoteCommentAddEmoji,
} from 'src/redux/slices/note';
import {
  onAddModificationEmojiReaction as ModificationAddEmoji,
  onAddCommentReaction as ModificationCommentAddEmoji,
} from 'src/redux/slices/modificationHistory';

// components
import { Iconify } from 'src/stories/components/Iconify';

// ----------------------------------------------------------------------

interface Props extends PickerStyles {
  chooseId: string;
  commId?: string;
  isModification?: boolean;
  isComment?: boolean;
  data?: typeof Data;
  disabled?: boolean;
  value: string;
  setValue: React.Dispatch<React.SetStateAction<string>>;
  onEmojiSelect?: (emoji: Emoji) => void;
  ref?: React.MutableRefObject<HTMLInputElement>;
  sx?: SxProps<Theme>;
}

export default function EmojiPicker({
  chooseId,
  commId,
  isModification,
  isComment,
  value,
  setValue,
  disabled,
  sx,
  ...other
}: Props) {
  const theme = useTheme();

  const emojiRef = useRef(null);

  const [open, setOpen] = useState(false);

  const handleOnEmojiSelect = (emoji: Emoji) => {
    setValue(value + emoji);

    const emojiReactionById = {
      emoji,
      chooseId,
      commId,
    };
    switch (isModification) {
      case true:
        console.log('Mod is true and its ID is: ', chooseId);
        if (isComment) {
          dispatch(ModificationCommentAddEmoji(emojiReactionById));
        } else {
          dispatch(ModificationAddEmoji(emojiReactionById));
        }
        break;
      case false:
        console.log('Mod is false and its ID is: ', chooseId);
        if (isComment) {
          dispatch(NoteCommentAddEmoji(emojiReactionById));
        } else {
          dispatch(NoteAddEmoji(emojiReactionById));
        }
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    new Picker({
      ref: emojiRef,
      data,
      onEmojiSelect: handleOnEmojiSelect,
      ...other,
    });
  }, [open]);

  const hexToRgbString = (hex: string) => hexToRgb(hex).replace('rgb(', '').replace(')', '');

  return (
    <>
      <GlobalStyles
        styles={{
          '#__next': {
            '--color-border': theme.palette.divider,
            '--rgb-accent': hexToRgbString(theme.palette.primary.main),
            '--rgb-background': hexToRgbString(theme.palette.background.paper),
            '--rgb-color': hexToRgbString(theme.palette.text.secondary), //
            '--rgb-input': 'transparent',
          },
        }}
      />

      <ClickAwayListener onClickAway={() => setOpen(false)}>
        <Box sx={{ position: 'relative' }}>
          <IconButton
            disabled={disabled}
            size="small"
            onClick={() => setOpen(!open)}
            sx={{
              color: (theme) => theme.palette.grey[450],
              mr: '6px',
              '&:focus-visible': {
                outline: `2px solid ${theme.palette.action.focus}`,
                outlineOffset: theme.spacing(0.5),
              },
            }}
          >
            <Iconify icon={'ic:outline-add-reaction'} width={24} height={24} />
          </IconButton>

          {open && (
            <Paper
              ref={emojiRef}
              sx={{
                bottom: 36,
                position: 'absolute',
                boxShadow: (theme) => theme.customShadows.dropdown,
                ...sx,
              }}
            />
          )}
        </Box>
      </ClickAwayListener>
    </>
  );
}
