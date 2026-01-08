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
  chooseId: string;
  commId: string;
  editState: boolean;
  className?: string;
  isMod?: boolean;
  isComment?: boolean;
};

export default function CommentTextFieldAction({
  handleEdit,
  handleDelete,
  chooseId,
  commId,
  editState,
  isMod,
  isComment,
  ...other
}: Props) {
  const [emojiReaction, setEmojiReaction] = useState('');

  const COMMENTS_ACTIONS = [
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
  ];
  const theme = useTheme();

  return (
    <RootStyle {...other}>
      <Box style={{ pointerEvents: 'auto' }}>
        <EmojiPicker
          isModification={isMod}
          isComment={isComment}
          value={emojiReaction}
          setValue={setEmojiReaction}
          chooseId={chooseId}
          commId={commId}
          disabled={false}
          sx={{ right: { xs: -80, sm: 0 } }}
        />
      </Box>
      {COMMENTS_ACTIONS.map((action) => (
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
                outlineOffset: theme.spacing(1),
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
