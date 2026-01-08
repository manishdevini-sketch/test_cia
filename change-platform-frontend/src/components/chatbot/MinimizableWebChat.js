'use client';

import classNames from 'classnames';
import React, {
  useCallback,
  // useMemo,
  useState,
} from 'react';
// import { createStore, createStyleSet } from 'botframework-webchat';

// import WebChat from './WebChat';

const MinimizableWebChat = () => {
  // const store = useMemo(
  //   () =>
  //     createStore({}, ({ dispatch }) => next => action => {
  //       if (action.type === 'DIRECT_LINE/CONNECT_FULFILLED') {
  //         dispatch({
  //           type: 'WEB_CHAT/SEND_EVENT',
  //           payload: {
  //             name: 'webchat/join',
  //             value: {
  //               language: window.navigator.language
  //             }
  //           }
  //         });
  //       } else if (action.type === 'DIRECT_LINE/INCOMING_ACTIVITY') {
  //         if (action.payload.activity.from.role === 'bot') {
  //           setNewMessage(true);
  //         }
  //       }

  //       return next(action);
  //     }),
  //   []
  // );

  // const styleSet = useMemo(
  //   () =>
  //     createStyleSet({
  //       backgroundColor: 'Transparent'
  //     }),
  //   []
  // );

  const [loaded, setLoaded] = useState(false);
  const [minimized, setMinimized] = useState(true);
  const [newMessage, setNewMessage] = useState(false);
  const [side, setSide] = useState('right');
  // eslint-disable-next-line no-unused-vars
  const [token, setToken] = useState();

  // const handleFetchToken = useCallback(async () => {
  //   let token;

  //   if (!token) {
  //     const res = await fetch('https://webchat-mockbot.azurewebsites.net/directline/token', { method: 'POST' });
  //     const { token } = await res.json();

  //     setToken(token);
  //   }
  // }, [setToken, token]);

  const handleMaximizeButtonClick = useCallback(async () => {
    setLoaded(true);
    setMinimized(false);
    setNewMessage(false);
  }, [setMinimized, setNewMessage]);

  const handleMinimizeButtonClick = useCallback(() => {
    setMinimized(true);
    setNewMessage(false);
  }, [setMinimized, setNewMessage]);

  const handleSwitchButtonClick = useCallback(() => {
    setSide(side === 'left' ? 'right' : 'left');
  }, [setSide, side]);

  return (
    <div className="minimizable-web-chat">
      {minimized && (
        <button className="maximize" onClick={handleMaximizeButtonClick}>
          <span className={token ? 'ms-Icon ms-Icon--MessageFill' : 'ms-Icon ms-Icon--Message'} />
          {newMessage && <span className="ms-Icon ms-Icon--CircleShapeSolid red-dot" />}
        </button>
      )}
      {loaded && (
        <div
          className={classNames(
            side === 'left' ? 'chat-box left' : 'chat-box right',
            minimized ? 'hide' : ''
          )}
        >
          <header>
            <div className="filler" />
            <button className="switch" onClick={handleSwitchButtonClick}>
              <span className="ms-Icon ms-Icon--Switch" />
            </button>
            <button className="minimize" onClick={handleMinimizeButtonClick}>
              <span className="ms-Icon ms-Icon--ChromeMinimize" />
            </button>
          </header>
          <iframe
            title="ChatGPT Assistant"
            src="https://chatgptassistant.azurewebsites.net/"
            height={'100%'}
            frameBorder="0"
          />
        </div>
      )}
    </div>
  );
};

export default MinimizableWebChat;
