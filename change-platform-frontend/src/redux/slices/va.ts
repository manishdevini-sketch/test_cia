import generateWelcomeRowMessage from 'src/app/(global)/insights-dashboard/chat/WelcomeMessage';
import { createSlice } from '@reduxjs/toolkit';
import { CHAT_ROLES, UIChatMessage } from 'src/@types/paretosChat';

// mock
import { systemMessagePrompt } from 'src/_cmp_static';

interface VAChat {
  messages: Array<UIChatMessage>;
  systemId: string;
}

const sysId = crypto.randomUUID();

const initialSystemMessage = {
  id: crypto.randomUUID(),
  sysId,
  role: CHAT_ROLES.SYSTEM,
  content: systemMessagePrompt,
};

export const initialState: VAChat = {
  messages: [initialSystemMessage],
  systemId: sysId,
};

const slice = createSlice({
  name: 'va',
  initialState,
  reducers: {
    setMessages(state, action) {
      state.messages = action.payload;
    },
    resetState(): VAChat {
      return {
        ...initialState,
        systemId: crypto.randomUUID(),
        messages: [
          {
            ...initialState.messages[0],
            id: crypto.randomUUID(),
            sysId: crypto.randomUUID(),
          },
        ],
      };
    },
  },
});

export const { setMessages, resetState } = slice.actions;

export default slice.reducer;
