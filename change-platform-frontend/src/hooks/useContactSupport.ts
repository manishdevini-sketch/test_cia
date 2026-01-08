import useVersionInfo from 'src/hooks/backend/useVersionInfo';
import useAuth from 'src/hooks/useAuth';
import { useMemo } from 'react';

const useContactSupport = () => {
  const { clientInfo } = useAuth();
  const clientName = clientInfo?.name;
  const { response } = useVersionInfo();

  // Use API version when available, otherwise default to an empty string
  const subject = useMemo(
    () =>
      `Support Request Reinvention Navigator Version ${response?.version || '1.4'} – ${clientName}`,
    [response?.version, clientName]
  );

  const email = 'customer.navigators@accenture.com';
  const body =
    'Dear User,\n\nPlease provide a brief description and screenshots of the issue you encounter (bug report, technical issue, missing editing rights, etc.), its urgency, your location or any additional information and feedback to help us assist you as soon as possible.\n\nThank you for your cooperation.\n\nYour Reinvention Navigator Support Team';

  const MAIL_LINK = useMemo(
    () => `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    [subject, body]
  );

  return {
    handleEmailClick: () => {
      window.location.href = MAIL_LINK;
    },
  };
};

export default useContactSupport;
