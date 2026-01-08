import { Comment } from 'src/@types/comment';

export interface ModHistory {
  modificationId: string;
  modificationText: string;
  modificationCreatedAt: string;
  modificationAuthorName: string;
  modificationEmojiReaction: string;
  modificationEditedAt: string;
  comments: Comment[];
}

export interface ModHistoryState {
  modifications: ModHistory[];
}
