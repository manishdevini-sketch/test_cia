// react
import { useEffect, useState } from 'react';

// ai
import { Message, useChat as useReactChat } from 'ai/react';

// types
import { CHAT_ROLES, UIChatMessage } from 'src/@types/paretosChat';

function useChat() {
  // use custom hooks from the library
  const { messages, handleInputChange, handleSubmit, append, isLoading } = useReactChat();
  // these rowMessages are what the user sees
  const [rowMessages, setRowMessages] = useState<Message[] | UIChatMessage[]>([]);

  const appendRowMessages = (m: Message | UIChatMessage, doNotSendMessage?: boolean) => {
    setRowMessages((prevMessages) => [...prevMessages, m]);
    if (m.role == CHAT_ROLES.USER && !doNotSendMessage) {
      append(m as Message);
    }
  };

  const setCustomMessages = (messages: Message[] | UIChatMessage[]) => {
    setRowMessages(messages);
  };

  useEffect(() => {
    // check if the last message is a new id or should overwrite
    if (messages && rowMessages) {
      const lastMessage =
        rowMessages[rowMessages.length - 1]?.id === messages[messages.length - 1]?.id
          ? rowMessages.length - 1
          : rowMessages.length;
      if (isLoading) {
        setRowMessages((prevValues) => [
          ...prevValues.slice(0, lastMessage),
          messages[messages.length - 1],
        ]);
      }
    }
  }, [messages, isLoading]);

  return {
    messages: rowMessages,
    setMessages: setCustomMessages,
    append: appendRowMessages,
    handleInputChange,
    handleSubmit,
    isLoading,
  };
}

export default useChat;
