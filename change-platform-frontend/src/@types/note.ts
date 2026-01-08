import { Comment } from 'src/@types/comment';

export interface Note {
  noteId: string;
  noteText: string;
  noteCreatedAt: string;
  noteAuthorName: string;
  noteEmojiReaction: string;
  noteEditedAt: string;
  comments: Comment[];
}

export interface NoteState {
  notes: Note[];
}
