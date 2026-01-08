'use client';

// @mui
import { Box, SxProps } from '@mui/material';

// components
import { PageHeader } from 'src/stories/components/PageHeader';

// utils
import { styled } from '@mui/material/styles';

// auth
import { getAccountName } from 'src/auth/msal';

const GreetingBox = styled(Box)({
  mt: 4,
  position: 'relative',
});

interface IModifiedGreeting {
  title: string;
  description: string;
  logo?: string;
  boxSx?: SxProps;
  pageHeaderSx?: SxProps;
  sx?: SxProps;
}

export const ModifiedGreeting = ({
  title,
  description,
  logo,
  boxSx,
  pageHeaderSx,
}: IModifiedGreeting) => {
  const username = getAccountName();
  const haveUsernameTemp = title.indexOf('{username}') > 0;
  const modifiedGreeting = haveUsernameTemp ? title.replace('{username}', username ?? ``) : title;

  return (
    <GreetingBox sx={boxSx}>
      <PageHeader
        title={modifiedGreeting}
        description={description}
        sx={pageHeaderSx}
        {...(logo ? { logo } : { logo: '' })}
      />
    </GreetingBox>
  );
};
