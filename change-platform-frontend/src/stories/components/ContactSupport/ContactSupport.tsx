'use client';

// mui
import { ButtonBase, SxProps, Typography, useTheme } from '@mui/material';

interface IContactSupport {
  clientName?: string;
  isInline?: boolean;
  buttonSx?: SxProps;
  sx?: SxProps;
}

export const ContactSupport = ({ clientName, isInline, buttonSx, sx }: IContactSupport) => {
  const theme = useTheme();
  const isDefinedClient = clientName !== undefined ? `– ${clientName}` : '';

  const email = 'customer.navigators@accenture.com';
  const subject = `Support Request Reinvention Navigator Version 1.0.0 ${isDefinedClient}`;
  const body =
    'Dear User,\n\nPlease provide a brief description and screenshots of the issue you encounter (bug report, technical issue, missing editing rights, etc.), its urgency, your location or any additional information and feedback to help us assist you as soon as possible.\n\nThank you for your cooperation.\n\nYour Reinvention Navigator Support Team';
  const MAIL_LINK = `mailto:${email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  return (
    <ButtonBase
      onClick={() => window.open(MAIL_LINK)}
      sx={{
        '&:focus': {
          outline: 'auto',
          outlineColor: theme.newPalette.primary.main,
        },
        ...buttonSx,
      }}
    >
      <Typography
        sx={{
          height: isInline ? '15px' : 'auto',
          color: theme.newPalette.grey[30],
          ...theme.newTypography.label.regular.s,
          textDecoration: 'underline',
          cursor: 'pointer',
          lineHeight: theme.spacing(2.5),
          ...sx,
        }}
      >
        {isInline ? 'contact support' : 'Contact Support'}
      </Typography>
    </ButtonBase>
  );
};
