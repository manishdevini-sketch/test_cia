'use client';

// react
import { useState } from 'react';

// uuid
import { v4 as uuid } from 'uuid';

// mui
import {
  Box,
  TextField,
  Typography,
  Grid,
  TextFieldProps,
  IconButton,
  InputAdornment,
  styled,
  useTheme,
} from '@mui/material';
import { Check, Send, Cancel } from '@mui/icons-material/';

// redux
import { dispatch } from 'src/redux/store';
import { TRootState } from 'src/redux/rootReducer';
import { useSelector } from 'react-redux';
import {
  onSendMessage,
  deleteMessage,
  onEditMessage,
  onAddNewComment,
  onEditComment,
  deleteComment,
} from 'src/redux/slices/note';

// icons
import { CommentToggleIcon, CommentToggleIconUp } from 'src/theme/overrides/CustomIcons';

// types
import { Note } from 'src/@types/note';

// themes
import dateFormats from 'src/theme/dates';

// components
import TextFieldAction from 'src/stories/components/TextFieldAction/TextFieldAction';
import { CommentTextFieldAction } from 'src/stories/components/CommentTextFieldAction';

// utils
import { formatDate } from 'src/utils/formatTime';

// ----------------------------------------------------------------------

type IStyledTextFieldProps = TextFieldProps & {
  hasText?: boolean;
  isSaved?: boolean;
};

export const StyledTextField = styled(TextField)<IStyledTextFieldProps>(({ hasText, error }) => ({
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

export default function NotesField({ entryText, authorName }): JSX.Element {
  const theme = useTheme();

  const { notes } = useSelector((state: TRootState) => state.notes);
  const [textValue, setTextValue] = useState('');
  const [hasText, setHasText] = useState(false);
  const [createdTextValue, setCreatedTextValue] = useState('');
  const [error, setError] = useState(false);
  const [editStates, setEditStates] = useState(notes.map(() => false));
  const [commentEditStates, setCommentEditStates] = useState(
    notes.map((note) => note.comments.map(() => false))
  );
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [editedCommentText, setEditedCommentText] = useState('');
  const [commentNoteId, setCommentNoteId] = useState('');
  const [showComments, setShowComments] = useState({});
  const getAuthorName = authorName;
  const maxCharacterCount = 2000;
  const newDate = formatDate(new Date(), dateFormats.notesField);

  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isCommentHovered, setIsCommentHovered] = useState(false);
  const [hoveredNote, setHoveredNote] = useState(null);
  const [hoveredComment, setHoveredComment] = useState(null);

  const handleMouseEnter = (noteId) => {
    setHoveredNote(noteId);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setHoveredNote(null);
    setIsHovered(false);
  };

  const handleFocusEnter = (noteId) => {
    setHoveredNote(noteId);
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

  const handleShowComments = (noteId) => {
    const commentShow = showComments[noteId];

    setShowComments({
      ...showComments,
      [noteId]: !commentShow,
    });
  };

  // This is the logic for the top new note entry area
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

  // This is the logic for notes that have been created already
  const handleExistingChange = (e) => {
    const { value } = e.target;
    const characterCount = value.length;
    setCreatedTextValue(value);
    setError(characterCount === maxCharacterCount);
  };

  const handleExistingCancel = (noteId) => {
    setCreatedTextValue('');
    setHasText(false);
    setError(false);
    const updatedEditStates = editStates.map((state, index) =>
      index === notes.findIndex((note) => note.noteId === noteId) ? false : state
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

  const handleExistingCommentCancel = (noteIndex, commentIndex) => {
    if (!commentEditStates) return;
    setEditedCommentText('');
    setHasText(false);
    setError(false);
    const updatedCommentEditStates = commentEditStates.map((commentStates, nIndex) =>
      nIndex === noteIndex
        ? commentStates.map((commentState, cIndex) =>
            cIndex === commentIndex ? false : commentState
          )
        : commentStates
    );
    setCommentEditStates(updatedCommentEditStates);
  };

  // This is the logic for sending, updating, and deleting notes
  const handleSend = () => {
    if (textValue.trim() === '') return;

    const newNote: Note = {
      noteId: uuid(),
      noteText: textValue,
      noteCreatedAt: newDate,
      noteAuthorName: getAuthorName,
      noteEditedAt: newDate,
      noteEmojiReaction: '',
      comments: [],
    };

    dispatch(onSendMessage(newNote));
    setTextValue('');
    setError(false);
  };

  const handleUpdate = (noteId) => {
    const updatedNote: Note = {
      noteId,
      noteText: createdTextValue,
      noteCreatedAt: newDate,
      noteAuthorName: getAuthorName,
      noteEditedAt: newDate,
      noteEmojiReaction: '',
      comments: [],
    };

    dispatch(onEditMessage(updatedNote));
    const updatedEditStates = editStates.map((state, index) =>
      index === notes.findIndex((note) => note.noteId === noteId) ? false : state
    );
    setEditStates(updatedEditStates);
    setCreatedTextValue('');
    setError(false);
  };

  const handleDelete = (noteIdToDelete) => {
    dispatch(deleteMessage(noteIdToDelete));
  };

  // This is the logic for sending, updating, and deleting comments
  const handleCommentSend = (noteId) => {
    if (commentText.trim() === '') return;

    const newComment = {
      commentId: uuid(),
      commentText,
      commentCreatedAt: newDate,
      commentAuthorName: getAuthorName,
      commentEditedAt: newDate,
      commentEmojiReaction: '', // You might need to handle emoji reactions for comments as well
    };

    dispatch(onAddNewComment({ noteId, ...newComment }));

    setCommentEditStates(notes.map((note) => note.comments.map(() => false)));
    setIsAddingComment(false);
    setCommentText('');
  };

  const handleComment = (noteId) => {
    // If the clicked note is the same as the note for which comment is already being added
    // Toggle the comment state to show/hide the comment TextField
    if (noteId === commentNoteId) {
      setIsAddingComment(!isAddingComment);
    } else {
      // If a different note is clicked, show the comment TextField for that note
      setIsAddingComment(true);
    }
    // Set the noteId for which comment is being added
    setCommentNoteId(noteId);
  };

  const handleCancelComment = () => {
    setIsAddingComment(false);
    setCommentText('');
  };

  const handleCommentUpdate = (noteId, commentId) => {
    if (!commentEditStates) return;
    const updatedComment = {
      commentId,
      commentText: editedCommentText,
      commentEditedAt: newDate,
    };

    dispatch(onEditComment({ noteId, ...updatedComment }));
    const updatedCommentEditStates = commentEditStates.map((commentStates, noteIndex) => {
      const noteToUpdate = notes[noteIndex]; // Get the current note for the outer loop
      if (noteToUpdate.noteId === noteId) {
        return commentStates.map((commentState, commentIndex) => {
          const commentToUpdate = noteToUpdate.comments[commentIndex]; // Get the current comment for the inner loop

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

  const handleCommentDelete = (noteId, commentIdToDelete) => {
    dispatch(deleteComment({ noteId, commentIdToDelete }));
  };

  const handleEdit = (note, noteIndex) => {
    const updatedEditStates = [...editStates];
    updatedEditStates[noteIndex] = true; // Turn on editing for the specific note
    setEditStates(updatedEditStates);
    setCreatedTextValue(note.noteText); // Populate the text field with the note content
  };

  // Begin code for rendering notes and comments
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
            helperText={error ? 'Limit of 2,000 characters reached' : ''}
            hasText={hasText}
            onChange={handleChange}
            multiline
            minRows={3}
            maxRows={8}
            placeholder={`Add your notes here`}
            id="note"
            color="primary"
            fullWidth
            value={textValue}
            InputProps={{
              inputProps: {
                maxLength: maxCharacterCount,
                sx: {
                  '::placeholder': {
                    fontStyle: 'italic',
                    fontColor: theme.palette.grey[650],
                  },
                },
              },
              sx: {
                backgroundColor: theme.palette.grey[75],
                padding: 3,
                marginBottom: 2, // sets the distance between the bottom of the input textfield and the first saved note.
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
            {notes.map((note, noteIndex) => (
              <div key={note.noteId}>
                {editStates[noteIndex] ? (
                  <Grid item key={note.noteId}>
                    <StyledTextField
                      value={createdTextValue}
                      multiline
                      fullWidth
                      onChange={handleExistingChange}
                      label="Editing"
                      minRows={3}
                      maxRows={3}
                      placeholder="Edit your note here"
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
                              {note.noteAuthorName}
                            </Typography>
                            <Typography sx={{ fontSize: '12px' }}>{note.noteCreatedAt}</Typography>
                            <TextFieldAction
                              isMod={false}
                              handleEdit={() => handleEdit(note, noteIndex)}
                              handleComment={() => handleComment(note.noteId)}
                              handleDelete={() => handleDelete(note.noteId)}
                              chooseId={note.noteId}
                              editState={editStates[noteIndex]}
                              commentState={isAddingComment && commentNoteId === note.noteId}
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
                                {note.noteEmojiReaction}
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
                                onClick={() => handleExistingCancel(note.noteId)}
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
                                onClick={() => handleUpdate(note.noteId)}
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
                  <Grid item key={note.noteId}>
                    <StyledTextField
                      value={note.noteText}
                      multiline
                      fullWidth
                      minRows={3}
                      maxRows={3}
                      onMouseEnter={() => handleMouseEnter(note.noteId)}
                      onMouseLeave={handleMouseLeave}
                      onFocus={() => handleFocusEnter(note.noteId)}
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
                              {note.noteAuthorName}
                            </Typography>
                            <Typography sx={{ fontSize: '12px' }}>{note.noteCreatedAt}</Typography>
                            {(isHovered || isFocused) && hoveredNote === note.noteId && (
                              <TextFieldAction
                                isMod={false}
                                handleEdit={() => handleEdit(note, noteIndex)}
                                handleComment={() => handleComment(note.noteId)}
                                handleDelete={() => handleDelete(note.noteId)}
                                chooseId={note.noteId}
                                editState={editStates[noteIndex]}
                                commentState={isAddingComment && commentNoteId === note.noteId}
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
                                {note.noteEmojiReaction}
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
                                {note.comments.length} Comment
                              </Typography>
                              <IconButton
                                onClick={() => handleShowComments(note.noteId)}
                                sx={{
                                  color: (theme) => theme.palette.grey[450],
                                  '&:hover': {
                                    cursor: 'pointer',
                                    background: 'none',
                                  },
                                  pointerEvents: 'auto',
                                }}
                              >
                                {showComments[note.noteId] ? (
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
                {isAddingComment && commentNoteId === note.noteId && (
                  <StyledTextField
                    error={error}
                    helperText={error ? `Limit of ${maxCharacterCount} characters reached` : ''}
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
                    id="note"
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
                                onClick={() => handleCommentSend(note.noteId)}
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
                {note.comments.map((comment, commentIndex) => (
                  <div key={comment.commentId}>
                    {showComments[note.noteId] ? null : (
                      <StyledTextField
                        key={comment.commentId}
                        value={
                          commentEditStates &&
                          commentEditStates[noteIndex] &&
                          commentEditStates[noteIndex][commentIndex]
                            ? editedCommentText
                            : comment.commentText
                        }
                        onChange={handleExistingCommentChange}
                        label={
                          commentEditStates &&
                          commentEditStates[noteIndex] &&
                          commentEditStates[noteIndex][commentIndex]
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
                              commentEditStates[noteIndex] &&
                              commentEditStates[noteIndex][commentIndex]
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
                                  isMod={false}
                                  isComment
                                  handleDelete={() =>
                                    handleCommentDelete(note.noteId, comment.commentId)
                                  }
                                  handleEdit={() => {
                                    const updatedCommentEditStates = [...commentEditStates];
                                    updatedCommentEditStates[noteIndex][commentIndex] = true; // Turn on editing for the specific comment
                                    setCommentEditStates(updatedCommentEditStates);
                                    setEditedCommentText(comment.commentText); // Populate the text field with the comment content
                                  }}
                                  chooseId={note.noteId}
                                  commId={comment.commentId}
                                  editState={
                                    !!(
                                      commentEditStates &&
                                      commentEditStates[noteIndex] &&
                                      commentEditStates[noteIndex][commentIndex]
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
                                commentEditStates[noteIndex] &&
                                commentEditStates[noteIndex][commentIndex] ? (
                                  <>
                                    <IconButton
                                      onClick={() =>
                                        handleExistingCommentCancel(noteIndex, commentIndex)
                                      }
                                      disabled={
                                        !(
                                          commentEditStates &&
                                          commentEditStates[noteIndex] &&
                                          commentEditStates[noteIndex][commentIndex]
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
                                        handleCommentUpdate(note.noteId, comment.commentId)
                                      }
                                      disabled={
                                        !(
                                          commentEditStates &&
                                          commentEditStates[noteIndex] &&
                                          commentEditStates[noteIndex][commentIndex]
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
