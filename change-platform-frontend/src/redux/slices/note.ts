import { createSlice } from '@reduxjs/toolkit';
// @types
import { NoteState } from 'src/@types/note';
// ----------------------------------------------------------------------

const initialState: NoteState = {
  notes: [],
};

const slice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    onSendMessage(state, action) {
      console.log(
        'logging payload that is about to be stored in NOTE object inside slide: ',
        action.payload
      );
      const note = action.payload;
      const {
        noteId,
        noteText,
        noteCreatedAt,
        noteAuthorName,
        noteEmojiReaction,
        noteEditedAt,
        comments,
      } = note;
      const newNote = {
        noteId,
        noteText,
        noteCreatedAt,
        noteAuthorName,
        noteEmojiReaction,
        noteEditedAt,
        comments,
      };

      newNote.comments = [];
      state.notes.unshift(newNote);
    },
    deleteMessage(state, action) {
      const noteIdToDelete = action.payload;
      console.log('about to delete note with id: ', noteIdToDelete);
      state.notes = state.notes.filter((note) => note.noteId !== noteIdToDelete);
    },
    onAddEmojiReaction(state, action) {
      const { emoji, chooseId } = action.payload;

      // Find the note with the matching noteId
      const updatedNotes = state.notes.map((note) => {
        if (note.noteId === chooseId) {
          // Update the note's emoji property with the emoji's native value
          const updatedNote = {
            ...note,
            noteEmojiReaction: emoji.native, // Assuming noteEmojiReaction is where you want to store the emoji's native value
          };
          console.log('Updated Note object:', updatedNote);
          return updatedNote;
        }
        return note;
      });
      return {
        ...state,
        notes: updatedNotes,
      };
    },
    onEditMessage(state, action) {
      const { noteId, noteText, noteEditedAt } = action.payload;

      const updatedNotes = state.notes.map((note) => {
        if (note.noteId === noteId) {
          const updatedNote = {
            ...note,
            noteText,
            noteEditedAt, // Updating the note text to be edited text by the user
          };
          return updatedNote;
        }
        return note;
      });
      return {
        ...state,
        notes: updatedNotes,
      };
    },
    onAddNewComment(state, action) {
      const {
        noteId,
        commentId,
        commentText,
        commentCreatedAt,
        commentAuthorName,
        commentEmojiReaction,
        commentEditedAt,
      } = action.payload;

      const addedNewComments = state.notes.map((note) => {
        if (note.noteId === noteId) {
          const newComment = {
            commentId,
            commentText,
            commentCreatedAt,
            commentAuthorName,
            commentEmojiReaction,
            commentEditedAt,
          };

          const addedComment = {
            ...note,
            comments: [...note.comments, newComment],
          };

          console.log('Updated Note object with new comment:', addedComment);
          return addedComment;
        }
        return note;
      });

      return {
        ...state,
        notes: addedNewComments,
      };
    },
    onEditComment(state, action) {
      const { noteId, commentId, commentText, commentEditedAt } = action.payload;

      const updatedNotes = state.notes.map((note) => {
        if (note.noteId === noteId) {
          const updatedComments = note.comments.map((comment) => {
            if (comment.commentId === commentId) {
              const updatedComment = {
                ...comment,
                commentText,
                commentEditedAt,
                // You might need to update other properties as well
              };
              return updatedComment;
            }
            return comment;
          });

          const updatedNote = {
            ...note,
            comments: updatedComments,
          };
          return updatedNote;
        }
        return note;
      });

      return {
        ...state,
        notes: updatedNotes,
      };
    },
    onAddCommentReaction(state, action) {
      const { emoji, chooseId, commId } = action.payload;

      const updatedNotes = state.notes.map((note) => {
        if (note.noteId === chooseId) {
          const updatedComments = note.comments.map((comment) => {
            if (comment.commentId === commId) {
              const updatedComment = {
                ...comment,
                commentEmojiReaction: emoji.native,
                // You might need to update other properties as well
              };
              return updatedComment;
            }
            return comment;
          });

          const updatedNote = {
            ...note,
            comments: updatedComments,
          };
          return updatedNote;
        }
        return note;
      });

      return {
        ...state,
        notes: updatedNotes,
      };
    },
    deleteComment(state, action) {
      const { noteId, commentIdToDelete } = action.payload;
      console.log(
        'about to delete comment with id:',
        commentIdToDelete,
        'from note with id:',
        noteId
      );

      state.notes = state.notes.map((note) => {
        // Check if the current note matches the noteId
        if (note.noteId === noteId) {
          // Filter out the comment with the specified commentIdToDelete
          const updatedComments = note.comments.filter(
            (comment) => comment.commentId !== commentIdToDelete
          );

          // If any comments were removed, return the note with updated comments array
          if (updatedComments.length !== note.comments.length) {
            return {
              ...note,
              comments: updatedComments,
            };
          }
        }

        // Return the note as is
        return note;
      });
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  onSendMessage,
  deleteMessage,
  onAddEmojiReaction,
  onEditMessage,
  onAddNewComment,
  onEditComment,
  onAddCommentReaction,
  deleteComment,
} = slice.actions;
