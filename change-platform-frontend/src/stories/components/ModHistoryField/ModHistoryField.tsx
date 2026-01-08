import { useState } from 'react';

// @mui and third party imports
import { Cancel, Check, Send } from '@mui/icons-material/';
import {
  Box,
  Grid,
  IconButton,
  InputAdornment,
  TextField,
  TextFieldProps,
  Typography,
  styled,
  useTheme,
} from '@mui/material';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import {
  deleteComment,
  deleteMessage,
  onAddNewComment,
  onEditComment,
  onEditMessage,
  onSendMessage,
} from 'src/redux/slices/modificationHistory';
import { dispatch } from 'src/redux/store';

// uuid
import { v4 as uuid } from 'uuid';

// icons
import { CommentToggleIcon, CommentToggleIconUp } from 'src/theme/overrides/CustomIcons';

// components and custom files
import { ModHistory } from 'src/@types/modHistory';
import { CommentTextFieldAction } from 'src/stories/components/CommentTextFieldAction';
import TextFieldAction from 'src/stories/components/TextFieldAction/TextFieldAction';

// utils
import { formatDate } from 'src/utils/formatTime';
import dateFormats from 'src/theme/dates';

// ----------------------------------------------------------------------

type IStyledTextFieldProps = TextFieldProps & {
  hasText?: boolean;
  isSaved?: boolean;
};

const StyledTextField = styled(TextField)<IStyledTextFieldProps>(({ hasText, error }) => ({
  // Styling for the TextField - START
  '& .MuiOutlinedInput-root': {
    borderRadius: '16px',
    '& > fieldset': {
      border: error ? '1px solid red' : (hasText && '1px solid #B3B2B5') || 'none',
    },
    '&:not(:focus)': {
      '&': {
        backgroundColor: hasText ? '#FFFFFF' : '#FAFAFA',
      },
    },
    '&:focus-within': {
      '& > fieldset': {
        border: error ? '1px solid red' : '1px solid #B3B2B5',
      },
      '&': {
        backgroundColor: '#FFFFFF',
      },
    },
  },
  // Styling for the TextField - END
  // Styling for the Inputadornment (position, typography etc.) - START
  '& .MuiInputBase-input': {
    position: 'relative',
    fontSize: '14px',
  },
  '& .MuiTypography-root': {
    color: (theme) => theme.palette.grey[450],
    fontWeight: (theme) => theme.typography.fontWeightNormal,
  },
  // Styling for the Inputadornment (position, typography etc.) - END
}));

export default function ModHistoryField({ entryText, authorName }): JSX.Element {
  const { modifications } = useSelector((state: TRootState) => state.modifications);

  const [textValue, setTextValue] = useState('');
  const [hasText, setHasText] = useState(false);
  const [createdTextValue, setCreatedTextValue] = useState('');
  const [error, setError] = useState(false);
  const [editStates, setEditStates] = useState(modifications.map(() => false));
  const [commentEditStates, setCommentEditStates] = useState(
    modifications.map((modification) => modification.comments.map(() => false))
  );
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [editedCommentText, setEditedCommentText] = useState('');
  const [commentModificationId, setCommentModificationId] = useState('');
  const [showComments, setShowComments] = useState({});
  const getAuthorName = authorName;
  const maxCharacterCount = 1000;
  const newDate = formatDate(new Date(), dateFormats.modHistoryField);

  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isCommentHovered, setIsCommentHovered] = useState(false);
  const [hoveredMod, setHoveredMod] = useState(null);
  const [hoveredComment, setHoveredComment] = useState(null);

  const theme = useTheme();

  const handleMouseEnter = (modificationId) => {
    setHoveredMod(modificationId);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setHoveredMod(null);
    setIsHovered(false);
  };

  const handleFocusEnter = (noteId) => {
    setHoveredMod(noteId);
    setIsFocused(true);
  };

  const handleCommentMouseEnter = (commentId) => {
    setHoveredComment(commentId);
    setIsCommentHovered(true);
  };

  const handleCommentMouseLeave = () => {
    setHoveredComment(null);
    setIsCommentHovered(false);
  };

  const handleShowComments = (modificationId) => {
    const commentShow = showComments[modificationId];

    setShowComments({
      ...showComments,
      [modificationId]: !commentShow,
    });
  };

  // This is the logic for the top new modification entry area
  const handleChange = (e) => {
    const { value } = e.target;
    const characterCount = value.length;
    setTextValue(value);
    setError(characterCount === maxCharacterCount);
  };

  const handleCancel = () => {
    setTextValue('');
    setHasText(false);
    setError(false);
  };

  // This is the logic for modifications that have been created already
  const handleExistingChange = (e) => {
    const { value } = e.target;
    const characterCount = value.length;
    setCreatedTextValue(value);
    setError(characterCount === maxCharacterCount);
  };

  const handleExistingCancel = (modificationId) => {
    setCreatedTextValue('');
    setHasText(false);
    setError(false);
    const updatedEditStates = editStates.map((state, index) =>
      index ===
      modifications.findIndex((modification) => modification.modificationId === modificationId)
        ? false
        : state
    );
    setEditStates(updatedEditStates);
  };

  // This is the logic for comments that have been created already
  const handleExistingCommentChange = (e) => {
    if (!commentEditStates) return;
    const { value } = e.target;
    const characterCount = value.length;
    setEditedCommentText(value);
    setError(characterCount === maxCharacterCount);
  };

  const handleExistingCommentCancel = (modificationIndex, commentIndex) => {
    if (!commentEditStates) return;
    setEditedCommentText('');
    setHasText(false);
    setError(false);
    const updatedCommentEditStates = commentEditStates.map((commentStates, nIndex) =>
      nIndex === modificationIndex
        ? commentStates.map((commentState, cIndex) =>
            cIndex === commentIndex ? false : commentState
          )
        : commentStates
    );
    setCommentEditStates(updatedCommentEditStates);
  };

  // This is the logic for sending, updating, and deleting modifications
  const handleSend = () => {
    if (textValue.trim() === '') return;
    const newModification: ModHistory = {
      modificationId: uuid(),
      modificationText: textValue,
      modificationCreatedAt: newDate,
      modificationAuthorName: getAuthorName,
      modificationEditedAt: newDate,
      modificationEmojiReaction: '',
      comments: [],
    };

    dispatch(onSendMessage(newModification));
    setTextValue('');
    setError(false);
  };

  const handleUpdate = (modificationId) => {
    const updatedModification: ModHistory = {
      modificationId,
      modificationText: createdTextValue,
      modificationCreatedAt: newDate,
      modificationAuthorName: getAuthorName,
      modificationEditedAt: newDate,
      modificationEmojiReaction: '',
      comments: [],
    };

    dispatch(onEditMessage(updatedModification));
    const updatedEditStates = editStates.map((state, index) =>
      index ===
      modifications.findIndex((modification) => modification.modificationId === modificationId)
        ? false
        : state
    );
    setEditStates(updatedEditStates);
    setCreatedTextValue('');
    setError(false);
  };

  const handleDelete = (modificationIdToDelete) => {
    dispatch(deleteMessage(modificationIdToDelete));
  };

  // This is the logic for sending, updating, and deleting comments
  const handleCommentSend = (modificationId) => {
    if (commentText.trim() === '') return;

    const newComment = {
      commentId: uuid(),
      commentText,
      commentCreatedAt: newDate,
      commentAuthorName: getAuthorName,
      commentEditedAt: newDate,
      commentEmojiReaction: '', // You might need to handle emoji reactions for comments as well
    };

    dispatch(onAddNewComment({ modificationId, ...newComment }));

    setCommentEditStates(
      modifications.map((modification) => modification.comments.map(() => false))
    );
    setIsAddingComment(false);
    setCommentText('');
  };

  const handleComment = (modificationId) => {
    // If the clicked modification is the same as the modification for which comment is already being added
    // Toggle the comment state to show/hide the comment TextField
    if (modificationId === commentModificationId) {
      setIsAddingComment(!isAddingComment);
    } else {
      // If a different modification is clicked, show the comment TextField for that modification
      setIsAddingComment(true);
    }
    // Set the modificationId for which comment is being added
    setCommentModificationId(modificationId);
  };

  const handleCancelComment = () => {
    setIsAddingComment(false);
    setCommentText('');
  };

  const handleCommentUpdate = (modificationId, commentId) => {
    if (!commentEditStates) return;
    const updatedComment = {
      commentId,
      commentText: editedCommentText,
      commentEditedAt: newDate,
    };

    dispatch(onEditComment({ modificationId, ...updatedComment }));
    const updatedCommentEditStates = commentEditStates.map((commentStates, modificationIndex) => {
      const modificationToUpdate = modifications[modificationIndex]; // Get the current modification for the outer loop
      if (modificationToUpdate.modificationId === modificationId) {
        return commentStates.map((commentState, commentIndex) => {
          const commentToUpdate = modificationToUpdate.comments[commentIndex]; // Get the current comment for the inner loop

          if (commentToUpdate.commentId === commentId) {
            return false; // Set the edit state to false for the targeted comment
          }
          return commentState; // Keep the edit state unchanged for other comments
        });
      }
      return commentStates;
    });

    setCommentEditStates(updatedCommentEditStates);
    setEditedCommentText('');
  };

  const handleCommentDelete = (modificationId, commentIdToDelete) => {
    dispatch(deleteComment({ modificationId, commentIdToDelete }));
  };

  const handleEdit = (modification, modificationIndex) => {
    const updatedEditStates = [...editStates];
    updatedEditStates[modificationIndex] = true; // Turn on editing for the specific modification
    setEditStates(updatedEditStates);
    setCreatedTextValue(modification.modificationText); // Populate the text field with the modification content
  };

  // Begin code for rendering modifications and comments
  return (
    <Grid container>
      <Grid item xs={3}>
        <Typography sx={{ pl: 3.125, color: (theme) => theme.palette.grey[450] }}>
          {entryText}{' '}
        </Typography>
      </Grid>
      <Grid item xs={9}>
        <Box
          component="form"
          sx={{
            pr: {
              xl: 27.5,
              lg: 11.25,
              xs: 0,
            },
          }}
        >
          <StyledTextField
            error={error}
            helperText={error ? `Limit of ${maxCharacterCount} characters reached` : ''}
            hasText={hasText}
            onChange={handleChange}
            multiline
            minRows={3}
            maxRows={8}
            onMouseLeave={handleMouseLeave}
            placeholder={`Add your modifications here`}
            id="modification"
            color="primary"
            fullWidth
            value={textValue}
            InputProps={{
              inputProps: {
                maxLength: maxCharacterCount,
                sx: {
                  '::placeholder': {
                    fontStyle: 'italic',
                    fontColor: '#837F89',
                  },
                },
              },
              sx: {
                backgroundColor: '#FAFAFA',
                padding: 3,
                marginBottom: 2, // sets the distance between the bottom of the input textfield and the first saved modification.
              },
              endAdornment: (
                <Box>
                  {textValue !== '' && (
                    <InputAdornment
                      position="end"
                      sx={{
                        bottom: '20px',
                        right: '5px',
                        position: 'absolute',
                      }}
                    >
                      <IconButton
                        onClick={handleCancel}
                        disabled={!textValue || error}
                        sx={{
                          '&:focus-visible': {
                            outline: `2px solid ${theme.palette.action.focus}`,
                            outlineOffset: theme.spacing(0.4),
                          },
                        }}
                      >
                        <Cancel
                          sx={{
                            fontSize: 20,
                            color: (theme) => theme.palette.grey[450],
                          }}
                        />
                      </IconButton>
                      <IconButton
                        onClick={handleSend}
                        disabled={!textValue || error}
                        sx={{
                          '&:focus-visible': {
                            outline: `2px solid ${theme.palette.action.focus}`,
                            outlineOffset: theme.spacing(0.4),
                          },
                        }}
                      >
                        <Send
                          sx={{
                            fontSize: 20,
                            color: (theme) => theme.palette.grey[450],
                          }}
                        />
                      </IconButton>
                    </InputAdornment>
                  )}
                </Box>
              ),
            }}
          />
        </Box>
        <Grid item xs={12}>
          <Box
            sx={{
              pr: {
                xl: 27.5,
                lg: 11.25,
                xs: 0,
              },
            }}
          >
            {modifications.map((modification, modificationIndex) => (
              <div key={modification.modificationId}>
                {editStates[modificationIndex] ? (
                  <Grid item key={modification.modificationId}>
                    <StyledTextField
                      value={createdTextValue}
                      multiline
                      fullWidth
                      onChange={handleExistingChange}
                      label="Editing"
                      placeholder="Edit your modification here"
                      minRows={3}
                      maxRows={3}
                      color="primary"
                      sx={{ marginBottom: 2, backgroundColor: '#FFFFFF' }}
                      InputProps={{
                        sx: {
                          pointerEvents: 'auto',
                        },
                        inputProps: {
                          sx: {
                            marginTop: 3.25, // this value sets the margin of the 2nd textfield and is ist set in conjunction with the 'top' parameter of '& .MuiInputAdornment-root' in order to manually configure the correct vertical alignment of the inputadornment and the textinput
                            paddingLeft: 1.25,
                            maxWidth: 'calc(100% - 160px)',
                          },
                        },
                        startAdornment: (
                          <InputAdornment
                            position="start"
                            sx={{
                              position: 'absolute',
                              top: '30px', // This value moves the inputadornment vertically up and down
                              left: '24px',
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            <Typography
                              sx={{
                                fontWeight: (theme) => theme.typography.fontWeightNormal,
                                fontSize: '16px',
                                marginRight: '16px',
                                color: (theme) => theme.palette.grey[450],
                              }}
                            >
                              {modification.modificationAuthorName}{' '}
                            </Typography>
                            <Typography sx={{ fontSize: '12px' }}>
                              {modification.modificationCreatedAt}
                            </Typography>
                            <TextFieldAction
                              isMod
                              handleEdit={() => handleEdit(modification, modificationIndex)}
                              handleComment={() => handleComment(modification.modificationId)}
                              handleDelete={() => handleDelete(modification.modificationId)}
                              chooseId={modification.modificationId}
                              editState={editStates[modificationIndex]}
                              commentState={
                                isAddingComment &&
                                commentModificationId === modification.modificationId
                              }
                            />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <Box>
                            <InputAdornment
                              position="end"
                              sx={{
                                bottom: '20px',
                                left: '15px',
                                position: 'absolute',
                              }}
                            >
                              <Typography sx={{ left: 0, bottom: 0 }}>
                                {modification.modificationEmojiReaction}
                              </Typography>
                            </InputAdornment>
                            <InputAdornment
                              position="end"
                              sx={{
                                bottom: '20px',
                                right: '5px',
                                position: 'absolute',
                              }}
                            >
                              <IconButton
                                onClick={() => handleExistingCancel(modification.modificationId)}
                                disabled={!createdTextValue || error}
                                sx={{
                                  '&:focus-visible': {
                                    outline: `2px solid ${theme.palette.action.focus}`,
                                    outlineOffset: theme.spacing(0.4),
                                  },
                                }}
                              >
                                <Cancel
                                  sx={{ fontSize: 20, color: (theme) => theme.palette.grey[450] }}
                                />
                              </IconButton>
                              <IconButton
                                onClick={() => handleUpdate(modification.modificationId)}
                                disabled={!createdTextValue || error}
                                sx={{
                                  '&:focus-visible': {
                                    outline: `2px solid ${theme.palette.action.focus}`,
                                    outlineOffset: theme.spacing(0.4),
                                  },
                                }}
                              >
                                <Check
                                  sx={{ fontSize: 20, color: (theme) => theme.palette.grey[450] }}
                                />
                              </IconButton>
                            </InputAdornment>
                          </Box>
                        ),
                      }}
                    />
                  </Grid>
                ) : (
                  <Grid item key={modification.modificationId}>
                    <StyledTextField
                      value={modification.modificationText}
                      multiline
                      fullWidth
                      minRows={3}
                      maxRows={3}
                      onMouseEnter={() => handleMouseEnter(modification.modificationId)}
                      onFocus={() => handleFocusEnter(modification.modificationId)}
                      onMouseLeave={handleMouseLeave}
                      sx={{ marginBottom: 2 }}
                      InputProps={{
                        sx: {
                          pointerEvents: 'none',
                        },
                        inputProps: {
                          sx: {
                            marginTop: 3.25, // this value sets the margin of the 2nd textfield and is ist set in conjunction with the 'top' parameter of '& .MuiInputAdornment-root' in order to manually configure the correct vertical alignment of the inputadornment and the textinput
                            paddingLeft: 1.25,
                            maxWidth: 'calc(100% - 160px)',
                          },
                        },
                        startAdornment: (
                          <InputAdornment
                            position="start"
                            sx={{
                              position: 'absolute',
                              top: '30px', // This value moves the inputadornment vertically up and down
                              left: '24px',
                              width: '100%',
                              display: 'flex',
                              alignItems: 'center',
                            }}
                          >
                            <Typography
                              sx={{
                                fontWeight: (theme) => theme.typography.fontWeightNormal,
                                fontSize: '16px',
                                marginRight: '16px',
                                color: (theme) => theme.palette.grey[450],
                              }}
                            >
                              {modification.modificationAuthorName}{' '}
                            </Typography>
                            <Typography sx={{ fontSize: '12px' }}>
                              {modification.modificationCreatedAt}
                            </Typography>
                            {(isHovered || isFocused) &&
                              hoveredMod === modification.modificationId && (
                                <TextFieldAction
                                  isMod
                                  handleEdit={() => handleEdit(modification, modificationIndex)}
                                  handleComment={() => handleComment(modification.modificationId)}
                                  handleDelete={() => handleDelete(modification.modificationId)}
                                  chooseId={modification.modificationId}
                                  editState={editStates[modificationIndex]}
                                  commentState={
                                    isAddingComment &&
                                    commentModificationId === modification.modificationId
                                  }
                                />
                              )}
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <Box>
                            <InputAdornment
                              position="end"
                              sx={{
                                bottom: '20px',
                                left: '15px',
                                position: 'absolute',
                              }}
                            >
                              <Typography sx={{ left: 0, bottom: 0 }}>
                                {modification.modificationEmojiReaction}
                              </Typography>
                            </InputAdornment>
                            <InputAdornment
                              position="end"
                              sx={{
                                bottom: '20px',
                                right: '5px',
                                position: 'absolute',
                              }}
                            >
                              <Typography
                                sx={{
                                  fontWeight: (theme) => theme.typography.fontWeightBold,
                                  fontSize: '12px',
                                  color: (theme) => theme.palette.grey[450],
                                }}
                              >
                                {modification.comments.length} Comment
                              </Typography>
                              <IconButton
                                onClick={() => handleShowComments(modification.modificationId)}
                                sx={{
                                  color: (theme) => theme.palette.grey[450],
                                  '&:hover': {
                                    cursor: 'pointer',
                                    background: 'none',
                                  },
                                  pointerEvents: 'auto',
                                  '&:focus-visible': {
                                    outline: `2px solid ${theme.palette.action.focus}`,
                                    outlineOffset: theme.spacing(1),
                                  },
                                }}
                              >
                                {showComments[modification.modificationId] ? (
                                  <CommentToggleIconUp
                                    sx={{
                                      width: '12px',
                                      height: '12px',
                                      color: (theme) => theme.palette.grey[450],
                                    }}
                                  />
                                ) : (
                                  <CommentToggleIcon
                                    sx={{
                                      width: '12px',
                                      height: '12px',
                                      color: (theme) => theme.palette.grey[450],
                                    }}
                                  />
                                )}
                              </IconButton>
                            </InputAdornment>
                          </Box>
                        ),
                      }}
                    />
                  </Grid>
                )}
                {showComments &&
                  isAddingComment &&
                  commentModificationId === modification.modificationId && (
                    <StyledTextField
                      error={error}
                      helperText={error ? 'Limit of 2,000 characters reached' : ''}
                      hasText={hasText}
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      multiline
                      fullWidth
                      minRows={3}
                      maxRows={3}
                      sx={{
                        width: '80%', // Adjust the width as needed
                        float: 'right',
                      }}
                      placeholder={`Add your comment here`}
                      id="modification"
                      color="primary"
                      InputProps={{
                        inputProps: {
                          maxLength: maxCharacterCount,
                          sx: {
                            '::placeholder': {
                              fontStyle: 'italic',
                              fontColor: '#837F89',
                            },
                          },
                        },
                        sx: {
                          backgroundColor: '#FAFAFA',
                          padding: 3,
                          marginBottom: 2,
                        },
                        endAdornment: (
                          <Box>
                            {commentText !== '' && (
                              <InputAdornment
                                position="end"
                                sx={{
                                  bottom: '20px',
                                  right: '5px',
                                  position: 'absolute',
                                }}
                              >
                                <IconButton
                                  onClick={handleCancelComment}
                                  disabled={!commentText || error}
                                  sx={{
                                    '&:focus-visible': {
                                      outline: `2px solid ${theme.palette.action.focus}`,
                                      outlineOffset: theme.spacing(0.4),
                                    },
                                  }}
                                >
                                  <Cancel
                                    sx={{
                                      fontSize: 20,
                                      color: (theme) => theme.palette.grey[450],
                                    }}
                                  />
                                </IconButton>
                                <IconButton
                                  onClick={() => handleCommentSend(modification.modificationId)}
                                  disabled={!commentText || error}
                                  sx={{
                                    '&:focus-visible': {
                                      outline: `2px solid ${theme.palette.action.focus}`,
                                      outlineOffset: theme.spacing(0.4),
                                    },
                                  }}
                                >
                                  <Send
                                    sx={{
                                      fontSize: 20,
                                      color: (theme) => theme.palette.grey[450],
                                    }}
                                  />
                                </IconButton>
                              </InputAdornment>
                            )}
                          </Box>
                        ),
                      }}
                    />
                  )}
                {modification.comments.map((comment, commentIndex) => (
                  <div key={comment.commentId}>
                    {showComments[modification.modificationId] ? null : (
                      <StyledTextField
                        key={comment.commentId}
                        value={
                          commentEditStates &&
                          commentEditStates[modificationIndex] &&
                          commentEditStates[modificationIndex][commentIndex]
                            ? editedCommentText
                            : comment.commentText
                        }
                        onChange={handleExistingCommentChange}
                        label={
                          commentEditStates &&
                          commentEditStates[modificationIndex] &&
                          commentEditStates[modificationIndex][commentIndex]
                            ? 'Editing'
                            : ''
                        }
                        multiline
                        minRows={3}
                        maxRows={3}
                        onMouseEnter={() => handleCommentMouseEnter(comment.commentId)}
                        onMouseLeave={handleCommentMouseLeave}
                        sx={{
                          marginBottom: 2,
                          backgroundColor: '#FFFFFF',
                          width: '80%',
                          float: 'right',
                        }}
                        InputProps={{
                          sx: {
                            pointerEvents:
                              commentEditStates &&
                              commentEditStates[modificationIndex] &&
                              commentEditStates[modificationIndex][commentIndex]
                                ? 'auto'
                                : 'none',
                          },
                          inputProps: {
                            sx: {
                              marginTop: 3.25, // this value sets the margin of the 2nd textfield and is ist set in conjunction with the 'top' parameter of '& .MuiInputAdornment-root' in order to manually configure the correct vertical alignment of the inputadornment and the textinput
                              paddingLeft: 1.25,
                              maxWidth: 'calc(100% - 160px)',
                            },
                          },
                          startAdornment: (
                            <InputAdornment
                              position="start"
                              sx={{
                                position: 'absolute',
                                top: '30px', // This value moves the inputadornment vertically up and down
                                left: '24px',
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                              }}
                            >
                              <Typography
                                sx={{
                                  fontWeight: (theme) => theme.typography.fontWeightNormal,
                                  fontSize: '16px',
                                  marginRight: '16px',
                                  color: (theme) => theme.palette.grey[450],
                                }}
                              >
                                {comment.commentAuthorName}
                              </Typography>
                              <Typography sx={{ fontSize: '12px' }}>
                                {comment.commentEditedAt}
                              </Typography>
                              {isCommentHovered && hoveredComment === comment.commentId && (
                                <CommentTextFieldAction
                                  isMod
                                  isComment
                                  handleDelete={() =>
                                    handleCommentDelete(
                                      modification.modificationId,
                                      comment.commentId
                                    )
                                  }
                                  handleEdit={() => {
                                    const updatedCommentEditStates = [...commentEditStates];
                                    updatedCommentEditStates[modificationIndex][commentIndex] =
                                      true; // Turn on editing for the specific comment
                                    setCommentEditStates(updatedCommentEditStates);
                                    setEditedCommentText(comment.commentText); // Populate the text field with the comment content
                                  }}
                                  chooseId={modification.modificationId}
                                  commId={comment.commentId}
                                  editState={
                                    !!(
                                      commentEditStates &&
                                      commentEditStates[modificationIndex] &&
                                      commentEditStates[modificationIndex][commentIndex]
                                    )
                                  }
                                />
                              )}
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <Box>
                              <InputAdornment
                                position="end"
                                sx={{ bottom: '20px', left: '14px', position: 'absolute' }}
                              >
                                {comment.commentEmojiReaction}
                              </InputAdornment>
                              <InputAdornment
                                position="end"
                                sx={{ bottom: '20px', right: '5px', position: 'absolute' }}
                              >
                                {commentEditStates &&
                                commentEditStates[modificationIndex] &&
                                commentEditStates[modificationIndex][commentIndex] ? (
                                  <>
                                    <IconButton
                                      onClick={() =>
                                        handleExistingCommentCancel(modificationIndex, commentIndex)
                                      }
                                      disabled={
                                        !(
                                          commentEditStates &&
                                          commentEditStates[modificationIndex] &&
                                          commentEditStates[modificationIndex][commentIndex]
                                        )
                                      }
                                      sx={{
                                        '&:focus-visible': {
                                          outline: `2px solid ${theme.palette.action.focus}`,
                                          outlineOffset: theme.spacing(0.4),
                                        },
                                      }}
                                    >
                                      <Cancel
                                        sx={{
                                          fontSize: 20,
                                          color: (theme) => theme.palette.grey[450],
                                        }}
                                      />
                                    </IconButton>
                                    <IconButton
                                      onClick={() =>
                                        handleCommentUpdate(
                                          modification.modificationId,
                                          comment.commentId
                                        )
                                      }
                                      disabled={
                                        !(
                                          commentEditStates &&
                                          commentEditStates[modificationIndex] &&
                                          commentEditStates[modificationIndex][commentIndex]
                                        )
                                      }
                                      sx={{
                                        '&:focus-visible': {
                                          outline: `2px solid ${theme.palette.action.focus}`,
                                          outlineOffset: theme.spacing(0.4),
                                        },
                                      }}
                                    >
                                      <Check
                                        sx={{
                                          fontSize: 20,
                                          color: (theme) => theme.palette.grey[450],
                                        }}
                                      />
                                    </IconButton>
                                  </>
                                ) : null}
                              </InputAdornment>
                            </Box>
                          ),
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </Box>
        </Grid>
      </Grid>
    </Grid>
  );
}
