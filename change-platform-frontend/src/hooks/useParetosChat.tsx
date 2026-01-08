'use client';

// react
import { FormEvent, useEffect, useState } from 'react';

// redux
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { setIsLoadingContent } from 'src/redux/slices/cid';
import { dispatch } from 'src/redux/store';
import { setMessages as paretosSetMessages } from 'src/redux/slices/paretos';

// api
import axios from 'axios';

// types
import { CHAT_ROLES, CHAT_ROUTES_TYPES, UIChatMessage } from 'src/@types/paretosChat';

// path
import { PATH_API } from 'src/routes/paths';

// auth
import { DeveloperAccess } from 'src/auth/role-access-groups';

// config
import config from '@/config';
import useRoles from 'src/hooks/useRoles';
import { mockChatExample } from 'src/_cmp_mock/_chat/_project_program_comparison';

// hooks
import useAuth from 'src/hooks/useAuth';

function useParetosChat(sessionId: string) {
  const { isLoadingContent } = useSelector((state: TRootState) => state.cid);
  const { isWritingContent } = useSelector((state: TRootState) => state.cid);
  const { messages } = useSelector((state: TRootState) => state.paretos);

  const setMessages = (messageArray) => {
    dispatch(paretosSetMessages(messageArray));
  };

  // RN client assignment information, not the user
  const { clientInfo } = useAuth();
  const { roleProvidesAccess } = useRoles();

  // these messages are what the user sees
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isWriting, setIsWriting] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>('');

  useEffect(() => {
    // Give the chat a small amount of time to transition to the writing phase
    setTimeout(
      () => {
        setIsLoading(isLoadingContent);
      },
      isLoadingContent ? 0 : 1000
    );
  }, [isLoadingContent]);

  useEffect(() => {
    setIsWriting(isWritingContent);
  }, [isWritingContent]);

  const sendMessage = async (
    message: string,
    messagesList: Array<UIChatMessage>,
    nextRoute?: CHAT_ROUTES_TYPES
  ) => {
    dispatch(setIsLoadingContent(true));
    const [clientOrgNameMapFrom, clientOrgNameMapTo] = config.paretosDevClientMapping.split('|');
    // if a developer role is present and the client name matches clientOrgNameMapFrom,
    // replace with clientOrgNamemapTo, otherwise send undefined
    const clientOrganizationName =
      roleProvidesAccess(DeveloperAccess) &&
      clientOrgNameMapFrom !== '' &&
      clientInfo?.name === clientOrgNameMapFrom
        ? clientOrgNameMapTo
        : undefined;

    const resp =
      message === 'test'
        ? mockChatExample
        : await axios.post(PATH_API.paretosChat, {
            sessionId,
            route: nextRoute === CHAT_ROUTES_TYPES.DEFAULT || !nextRoute ? undefined : nextRoute,
            question: message,
            clientName: clientOrganizationName,
          });

    dispatch(setIsLoadingContent(false));

    const responseMessage = resp.data;
    responseMessage.createdAt = new Date();

    messagesList.splice(messagesList.length - 1, 1, responseMessage);

    setMessages(messagesList);
  };

  // this automatically sends a message as well by default
  const appendMessages = (m: UIChatMessage, doNotSendMessage?: boolean) => {
    // add loading message along with the actual message
    const loadingMessage: UIChatMessage = {
      id: crypto.randomUUID(),
      content: '',
      role: CHAT_ROLES.ASSISTANT,
      createdAt: new Date(),
      animation: undefined,
    };
    setMessages([...messages, m, loadingMessage]);

    const copyOfState = [...messages];
    copyOfState.push(m);
    copyOfState.push({
      id: crypto.randomUUID(),
      content: '',
      role: CHAT_ROLES.ASSISTANT,
      createdAt: new Date(),
      animation: undefined,
    });
    if (!doNotSendMessage) {
      sendMessage(m.content, copyOfState, m.route);
    }
  };

  const setCustomMessages = (m: UIChatMessage[]) => {
    setMessages(m);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message: UIChatMessage = {
      id: crypto.randomUUID(),
      sessionId,
      createdAt: new Date(),
      content: inputText,
      role: CHAT_ROLES.USER,
    };
    appendMessages(message);
    setInputText('');
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    e.preventDefault();
    setInputText(e.target.value);
  };

  return {
    messages,
    setMessages: setCustomMessages,
    append: appendMessages,
    handleInputChange,
    handleSubmit,
    isLoading,
    isWriting,
  };
}

export default useParetosChat;
