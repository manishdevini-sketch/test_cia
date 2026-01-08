import generateWelcomeRowMessage from 'src/app/(global)/insights-dashboard/chat/WelcomeMessage';
import { createSlice } from '@reduxjs/toolkit';
import { CHAT_ROLES, UIChatMessage } from 'src/@types/paretosChat';

// mock
import { systemMessagePrompt } from 'src/_cmp_static';

interface ParetosChat {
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

export const initialState: ParetosChat = {
  messages: [initialSystemMessage, generateWelcomeRowMessage()],
  systemId: sysId,
};

const slice = createSlice({
  name: 'paretos',
  initialState,
  reducers: {
    setMessages(state, action) {
      state.messages = action.payload;
    },
  },
});

export const { setMessages } = slice.actions;

export default slice.reducer;
