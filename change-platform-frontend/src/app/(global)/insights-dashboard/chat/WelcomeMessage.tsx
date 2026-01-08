'use client';

// mui
import { Typography } from '@mui/material';

// types
import { CHAT_ROLES, UIChatMessage } from 'src/@types/paretosChat';

// auth
import { getAccountName } from 'src/auth/msal';

// strings
import { welcomeMessagePrompt, welcomeGreeting, disclaimerMessage } from 'src/_cmp_static';

function getSalutation(hours, visitCount) {
  if (visitCount <= 1) {
    return welcomeGreeting.WELCOME;
  }
  if (hours < 12 && hours >= 5) {
    return welcomeGreeting.GOOD_MORNING;
  }
  if (hours >= 12 && hours < 18) {
    return welcomeGreeting.GOOD_AFTERNOON;
  }
  if (hours >= 18 || hours < 5) {
    return welcomeGreeting.GOOD_EVENING;
  }
  return welcomeGreeting.WELCOME;
}

export default function generateWelcomeRowMessage(): UIChatMessage {
  const name = getAccountName();
  const count =
    typeof localStorage !== 'undefined' && 'visitCounter' in localStorage
      ? Number(localStorage.visitCounter)
      : 1;
  const visitCount = count;
  const salutation = getSalutation(new Date().getHours(), visitCount);
  const greeting = `${salutation}, ${name}! `;
  const executiveSummaryData = {
    title: greeting,
  };
  const content =
    visitCount <= 1 ? `${welcomeMessagePrompt}\n${disclaimerMessage}` : `${welcomeMessagePrompt}`;

  return {
    id: crypto.randomUUID(),
    titleComponent: (
      <Typography
        sx={{
          fontSize: '48px',
          fontStyle: 'normal',
          fontWeight: '300',
          lineHeight: '60px',
          paddingBottom: '16px',
        }}
      >
        {executiveSummaryData.title}
      </Typography>
    ),
    content,
    role: CHAT_ROLES.FUNCTION,
  };
}
