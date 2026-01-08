import { createSlice } from '@reduxjs/toolkit';
// @types
import { ModHistoryState } from 'src/@types/modHistory';
// ----------------------------------------------------------------------

const initialState: ModHistoryState = {
  modifications: [],
};

const slice = createSlice({
  name: 'modifications',
  initialState,
  reducers: {
    onSendMessage(state, action) {
      console.log(
        'logging payload that is about to be stored in MODIFICATION object inside slide: ',
        action.payload
      );
      const modification = action.payload;
      const {
        modificationId,
        modificationText,
        modificationCreatedAt,
        modificationAuthorName,
        modificationEmojiReaction,
        modificationEditedAt,
        comments,
      } = modification;
      const newModification = {
        modificationId,
        modificationText,
        modificationCreatedAt,
        modificationAuthorName,
        modificationEmojiReaction,
        modificationEditedAt,
        comments,
      };

      newModification.comments = [];
      state.modifications.unshift(newModification);
    },
    deleteMessage(state, action) {
      const modificationIdToDelete = action.payload;
      console.log('about to delete modification with id: ', modificationIdToDelete);
      state.modifications = state.modifications.filter(
        (modification) => modification.modificationId !== modificationIdToDelete
      );
    },
    onAddModificationEmojiReaction(state, action) {
      const { emoji, chooseId } = action.payload;

      // Find the modification with the matching modificationId
      const updatedModifications = state.modifications.map((modification) => {
        if (modification.modificationId === chooseId) {
          // Update the modification's emoji property with the emoji's native value
          const updatedModification = {
            ...modification,
            modificationEmojiReaction: emoji.native, // Assuming modificationEmojiReaction is where you want to store the emoji's native value
          };
          console.log('Updated Modification object:', updatedModification);
          return updatedModification;
        }
        return modification;
      });
      return {
        ...state,
        modifications: updatedModifications,
      };
    },
    onEditMessage(state, action) {
      const { modificationId, modificationText, modificationEditedAt } = action.payload;

      const updatedModifications = state.modifications.map((modification) => {
        if (modification.modificationId === modificationId) {
          const updatedModification = {
            ...modification,
            modificationText,
            modificationEditedAt, // Updating the modification text to be edited text by the user
          };
          console.log('Updated Modification object:', updatedModification);
          return updatedModification;
        }
        return modification;
      });
      return {
        ...state,
        modifications: updatedModifications,
      };
    },
    onAddNewComment(state, action) {
      const {
        modificationId,
        commentId,
        commentText,
        commentCreatedAt,
        commentAuthorName,
        commentEmojiReaction,
        commentEditedAt,
      } = action.payload;

      const addedNewComments = state.modifications.map((modification) => {
        if (modification.modificationId === modificationId) {
          const newComment = {
            commentId,
            commentText,
            commentCreatedAt,
            commentAuthorName,
            commentEmojiReaction,
            commentEditedAt,
          };

          const addedComment = {
            ...modification,
            comments: [...modification.comments, newComment],
          };

          console.log('Updated Modification object with new comment:', addedComment);
          return addedComment;
        }
        return modification;
      });

      return {
        ...state,
        modifications: addedNewComments,
      };
    },
    onEditComment(state, action) {
      const { modificationId, commentId, commentText, commentEditedAt } = action.payload;

      const updatedModifications = state.modifications.map((modification) => {
        if (modification.modificationId === modificationId) {
          const updatedComments = modification.comments.map((comment) => {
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

          const updatedModification = {
            ...modification,
            comments: updatedComments,
          };
          return updatedModification;
        }
        return modification;
      });

      return {
        ...state,
        modifications: updatedModifications,
      };
    },
    onAddCommentReaction(state, action) {
      const { emoji, chooseId, commId } = action.payload;

      const updatedModifications = state.modifications.map((modification) => {
        if (modification.modificationId === chooseId) {
          const updatedComments = modification.comments.map((comment) => {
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

          const updatedModification = {
            ...modification,
            comments: updatedComments,
          };
          return updatedModification;
        }
        return modification;
      });

      return {
        ...state,
        modifications: updatedModifications,
      };
    },
    deleteComment(state, action) {
      const { modificationId, commentIdToDelete } = action.payload;
      console.log(
        'about to delete comment with id:',
        commentIdToDelete,
        'from modification with id:',
        modificationId
      );

      state.modifications = state.modifications.map((modification) => {
        // Check if the current modification matches the modificationId
        if (modification.modificationId === modificationId) {
          // Filter out the comment with the specified commentIdToDelete
          const updatedComments = modification.comments.filter(
            (comment) => comment.commentId !== commentIdToDelete
          );

          // If any comments were removed, return the modification with updated comments array
          if (updatedComments.length !== modification.comments.length) {
            return {
              ...modification,
              comments: updatedComments,
            };
          }
        }

        // Return the modification as is
        return modification;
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
  onAddModificationEmojiReaction,
  onEditMessage,
  onAddNewComment,
  onEditComment,
  onAddCommentReaction,
  deleteComment,
} = slice.actions;
