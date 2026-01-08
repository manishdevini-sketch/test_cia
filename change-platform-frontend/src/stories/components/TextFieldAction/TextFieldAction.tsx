import { useState } from 'react';

// @mui
import { Box, Tooltip, IconButton, styled, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { EmojiPicker } from 'src/stories/components/EmojiPicker';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  height: 40,
  margin: 'auto',
  display: 'flex',
  position: 'absolute',
  alignItems: 'center',
  top: -17,
  right: 32,
  borderRadius: theme.shape.borderRadius,
  backgroundColor: 'transparent',
  transition: theme.transitions.create('opacity'),
}));

// ----------------------------------------------------------------------

type Props = {
  handleAddReaction?: (emojiReaction: string) => void;
  handleEdit?: (editState: boolean) => void;
  handleDelete?: (chooseId: string) => void;
  handleComment?: (commentState: boolean) => void;
  chooseId: string;
  editState: boolean;
  commentState: boolean;
  className?: string;
  isMod?: boolean;
};

export default function TextFieldAction({
  handleEdit,
  handleDelete,
  handleComment,
  chooseId,
  editState,
  commentState,
  isMod,
  ...other
}: Props) {
  const [emojiReaction, setEmojiReaction] = useState('');
  const theme = useTheme();

  const TEXT_ACTIONS = [
    {
      name: 'Edit',
      icon: 'mdi:edit-outline',
      action: () => handleEdit?.(editState),
    },
    {
      name: 'Delete',
      icon: 'ic:outline-delete',
      action: () => handleDelete?.(chooseId),
    },
    {
      name: 'Add Comment',
      icon: 'iconamoon:comment-add-light',
      action: () => handleComment?.(commentState),
    },
  ];

  return (
    <RootStyle {...other}>
      <Box style={{ pointerEvents: 'auto' }}>
        <EmojiPicker
          isModification={isMod}
          isComment={false}
          value={emojiReaction}
          setValue={setEmojiReaction}
          chooseId={chooseId}
          disabled={false}
          sx={{ right: { xs: -80, sm: 0 } }}
        />
      </Box>
      {TEXT_ACTIONS.map((action) => (
        <Tooltip key={action.name} title={action.name}>
          <IconButton
            size="small"
            onClick={action.action}
            disabled={editState}
            sx={{
              pointerEvents: 'auto',
              mx: 0.5,
              borderRadius: 1,
              color: theme.newPalette.neutrals[30],
              '&:focus-visible': {
                outline: `2px solid ${theme.newPalette.action.focus}`,
                outlineOffset: theme.spacing(0.5),
                borderRadius: theme.shape.borderRadius,
              },
            }}
          >
            <Iconify icon={action.icon} width={20} height={20} />
          </IconButton>
        </Tooltip>
      ))}
    </RootStyle>
  );
}
