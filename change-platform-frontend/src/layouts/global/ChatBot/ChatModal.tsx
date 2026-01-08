// mui
import {
  Avatar,
  Checkbox,
  FormGroup,
  FormControlLabel,
  Slide,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import { forwardRef, useEffect, useState } from 'react';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { CheckboxIconDropDown } from 'src/icons/checkboxIcon';
import { CheckboxCheckedIconDropDown } from 'src/icons/checkboxCheckedIcon';
import Backdrop from '@mui/material/Backdrop';

// redux
import { useSelector } from 'react-redux';
import { setIsFabOpen, setCardMetricsMessage } from 'src/redux/slices/cid';
import { dispatch } from 'src/redux/store';
import { TRootState } from 'src/redux/rootReducer';

// utils
import cssStyles from 'src/utils/cssStyles';

// static text
import {
  doNotShowAgainLabel,
  askCorbisTitle,
  startChatLabel,
} from 'src/_cmp_static/_metrics_panel/_chat_modal';

// components
import StartChatButton from 'src/layouts/global/ChatBot/StartChatButton';

type IChatModalProps = {
  onClick: () => void;
  ref: React.Ref<HTMLDivElement>;
  isOpen: boolean;
};

const ChatModal = forwardRef(({ onClick, isOpen }: IChatModalProps, ref) => {
  const { cardMetricsMessage } = useSelector((state: TRootState) => state.cid);

  const [checked, setChecked] = useState(localStorage?.getItem('hideMetricsChatPrompt') === 'true');
  const [open, setOpen] = useState(isOpen);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    localStorage?.setItem('hideMetricsChatPrompt', `${checked}`);
  }, [checked]);

  const handleChecked = (event) => {
    setChecked(event.target.checked);
  };

  const onFocus = () => {
    setFocused(true);
  };
  const onBlur = () => {
    setFocused(false);
  };

  const theme = useTheme();
  return (
    <Backdrop open={open} ref={ref}>
      <Slide in={open} direction="left" {...(open ? { timeout: 500 } : {})}>
        <Stack
          direction="column"
          sx={{
            ...cssStyles(theme).bgBlur(),
            position: 'fixed',
            backgroundColor: '#FFF',
            bottom: '53px',
            right: '10px',
            width: '476px',
            borderRadius: '24px',
            padding: '24px',
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && isOpen) {
              setOpen(false);
              setTimeout(() => {
                dispatch(setCardMetricsMessage(''));
                dispatch(setIsFabOpen(false));
              }, 0);
            }
          }}
        >
          <Stack
            direction="row"
            sx={{ marginBottom: '32px', display: 'flex', height: '40px', paddingRight: '8px' }}
          >
            <Stack
              sx={{
                display: 'flex',
                flexDirection: 'row',
                marginY: 'auto',
              }}
            >
              <Avatar sx={{ height: '32px', width: '32px' }} src="/assets/chat/corbis_avatar.jpg" />
              <Typography
                aria-label="ask-corbis"
                sx={{
                  paddingLeft: '8px',
                  fontWeight: theme.typography.fontWeightNormal,
                  fontSize: '20px',
                  lineHeight: '28px',
                  marginY: 'auto',
                  color: theme.palette.grey[450],
                }}
              >
                {askCorbisTitle}
              </Typography>
            </Stack>
            <CloseOutlinedIcon
              sx={{
                width: '24px',
                height: '24px',
                display: 'flex',
                alignItems: 'center',
                marginLeft: 'auto',
                cursor: 'pointer',
                marginY: 'auto',
              }}
              aria-label="ask-corbis-close-icon"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e?.keyCode === 13) {
                  setOpen(false);
                  setTimeout(() => {
                    dispatch(setCardMetricsMessage(''));
                    dispatch(setIsFabOpen(false));
                  }, 0);
                }
              }}
              onClick={() => {
                setOpen(false);
                setTimeout(() => {
                  dispatch(setCardMetricsMessage(''));
                  dispatch(setIsFabOpen(false));
                }, 0);
              }}
            />
          </Stack>
          <Stack direction="row" sx={{ paddingBottom: '32px' }}>
            <Typography
              sx={{ color: theme.palette.grey[450], fontSize: '16px', lineHeight: '24px' }}
            >
              {cardMetricsMessage?.messageModalDisplay}
            </Typography>
          </Stack>
          <Stack direction="row" sx={{ display: 'flex' }}>
            <FormGroup sx={{ marginY: 'auto', marginLeft: '10px' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    tabIndex={0}
                    onFocus={onFocus}
                    onBlur={onBlur}
                    inputProps={{
                      'aria-label': 'ask-corbis-checkbox',
                    }}
                    sx={{
                      outline: focused ? `1px solid ${theme.palette.cmp.primary50}` : '',
                      outlineOffset: focused ? '-5px' : '0px',
                      borderRadius: '7px',
                      size: '45px',
                      '&:hover': {
                        backgroundColor: theme.newPalette.surface[90],
                      },
                    }}
                    checked={checked}
                    onChange={handleChecked}
                    icon={<CheckboxIconDropDown />}
                    checkedIcon={<CheckboxCheckedIconDropDown />}
                  />
                }
                label={
                  <Typography
                    sx={{
                      fontSize: '14px',
                      marginLeft: '4px',
                      color: theme.palette.grey[1700],
                    }}
                    aria-label="ask-corbis-dont-show-again"
                  >
                    {doNotShowAgainLabel}
                  </Typography>
                }
              />
            </FormGroup>

            <StartChatButton
              label={startChatLabel}
              sx={{
                display: 'inline-flex',
                position: 'relative',
                marginLeft: 'auto',
              }}
              onClick={() => {
                setOpen(false);
                onClick();
              }}
            />
          </Stack>
        </Stack>
      </Slide>
    </Backdrop>
  );
});
ChatModal.displayName = 'ChatModal';

export default ChatModal;
