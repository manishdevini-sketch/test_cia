// @mui
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import { Box } from '@mui/material';

// redux
import {
  ICardMetrics,
  VAChatRequest,
  setCardMetricsMessage,
  setIsFabOpen,
} from 'src/redux/slices/cid';
import { dispatch } from 'src/redux/store';

// component
import { MetricsCTAButton } from '@/app/(global)/insights-dashboard/metrics/shared/MetricsCTAButton';

// static
import { learnMoreInChatLabel } from 'src/_cmp_static/_metrics_panel/_change_intensity';

interface IAskCorbisButtonProps {
  metricsMessage: string;
  marginTop?: string;
  metricsCard: ICardMetrics;
  messageModalDisplay: string;
  messageChatDisplay: string;
  vaChatRequest?: VAChatRequest;
  chatEnabled: boolean;
}

export const AskCorbisButton = ({
  metricsMessage,
  messageModalDisplay,
  messageChatDisplay,
  vaChatRequest,
  metricsCard,
  marginTop,
  chatEnabled,
}: IAskCorbisButtonProps) =>
  chatEnabled ? (
    <MetricsCTAButton
      onClick={() => {
        dispatch(
          setCardMetricsMessage({
            card: metricsCard,
            message: metricsMessage,
            messageModalDisplay,
            messageChatDisplay,
            vaChatRequest,
          })
        );
        dispatch(setIsFabOpen(true));
      }}
      label={learnMoreInChatLabel}
      icon={<ForumOutlinedIcon sx={{ marginLeft: '6px', width: '16px' }} />}
      marginTop={marginTop}
    />
  ) : (
    <Box
      component="div"
      sx={{
        display: 'flex',
        width: '100%',
        justifyContent: 'center',
      }}
    />
  );
