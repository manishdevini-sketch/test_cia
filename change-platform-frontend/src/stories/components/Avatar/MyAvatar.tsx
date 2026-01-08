// utils
import createAvatar from 'src/utils/createAvatar';
//
import Avatar, { Props as AvatarProps } from 'src/stories/components/Avatar/Avatar';

// auth
import { getAccountName } from 'src/auth/msal';

// ----------------------------------------------------------------------

export default function MyAvatar({ ...other }: AvatarProps) {
  const accountName = getAccountName();

  return (
    <Avatar
      src=""
      alt={accountName}
      color={createAvatar(accountName).color}
      sx={{ width: '44px', height: '44px' }}
      {...other}
    >
      {createAvatar(accountName).name}
    </Avatar>
  );
}
