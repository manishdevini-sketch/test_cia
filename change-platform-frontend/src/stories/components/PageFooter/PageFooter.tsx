'use client';

// @mui
import { Grid, Stack, styled, SxProps, Typography, useTheme } from '@mui/material';

// next
import Link from 'next/link';

// mock
import { footerData } from 'src/_cmp_static';

// route
import { PATH_PRIVACY_ACCENTURE, PATH_PRIVACY_CLIENT } from 'src/routes/paths';

// hooks
import useAuth from 'src/hooks/useAuth';

// components
import { ContactSupport } from 'src/stories/components/ContactSupport/ContactSupport';
import { ToggleSwitch } from 'src/stories/components/ToggleSwitch';

// redux
import { toggleExpertView } from 'src/redux/slices/expertView';
import { useDispatch, useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

const HorizontalLine = styled('footer')(({ theme }) => ({
  borderTop: `1px solid ${theme.palette.cmp.lightDivider}`,
  position: 'absolute',
  width: '100%',
  left: '0',
}));

interface IFooter {
  sx?: SxProps;
  // eslint-disable-next-line react/no-unused-prop-types
  clientName?: string;
}

const GlobalPageFooter = ({ sx }: IFooter) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const isSwitchOn = useSelector((state: TRootState) => state.expertViewToggle.isExpertViewEnabled);
  const { isAuthenticated, clientInfo } = useAuth();

  const handleSwitchChange = () => {
    dispatch(toggleExpertView());
  };
  return (
    <Stack alignItems="flex-end" sx={{ paddingTop: theme.spacing(20), ...sx }}>
      <HorizontalLine />
      <Grid container gap={1.25} alignItems="center">
        <Grid
          container
          component="img"
          src={footerData.logoPath}
          sx={{
            paddingBottom: theme.spacing(1.625),
            width: theme.spacing(9.5),
            height: theme.spacing(10),
            marginRight: theme.spacing(3),
            display: 'flex',
            flexDirectn: 'column',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        />
        {isAuthenticated && (
          <Grid
            item
            sx={{
              margin: theme.spacing(4),
            }}
          >
            <ToggleSwitch
              label="Expert view"
              isChecked={isSwitchOn}
              onChange={handleSwitchChange}
              sx={{ ...theme.newTypography.label.regular.s }}
            />
          </Grid>
        )}
        <Grid
          item
          xs
          sx={{
            display: 'flex',
            flexDirection: 'row',
            gap: 2,
          }}
        >
          <Grid item xs>
            <Link
              href={
                clientInfo?.name.toUpperCase() === 'ACCENTURE'
                  ? PATH_PRIVACY_ACCENTURE
                  : PATH_PRIVACY_CLIENT
              }
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                window.open(
                  e.currentTarget.href,
                  'popup',
                  'width=600,height=400,scrollbars=yes,resizable=yes'
                );
              }}
              style={{
                outline: 'none',
              }}
              onFocus={(e) => {
                const target = e.currentTarget;
                target.style.outline = `auto ${theme.newPalette.primary.main}`;
              }}
              onBlur={(e) => {
                const target = e.currentTarget;
                target.style.outline = 'none';
              }}
            >
              <Typography
                sx={{
                  ...theme.newTypography.label.regular.s,
                  color: theme.newPalette.grey[30],
                  lineHeight: theme.spacing(2.5),
                  textDecoration: 'underline',
                }}
              >
                {footerData.privacyStatement}
              </Typography>
            </Link>
          </Grid>

          <Grid item xs justifyContent="flex-start" alignItems="flex-start">
            <Typography
              sx={{
                ...theme.newTypography.label.regular.s,
                color: theme.newPalette.grey[30],
              }}
            >
              <ContactSupport
                clientName={clientInfo?.name}
                buttonSx={{
                  width: '100%',
                  textAlign: 'left',
                  display: 'block',
                }}
              />
            </Typography>
          </Grid>

          {isAuthenticated && (
            <Grid item xs>
              <Link
                href="/faqs"
                style={{
                  outline: 'none',
                }}
                onFocus={(e) => {
                  const target = e.currentTarget;
                  target.style.outline = `auto ${theme.newPalette.primary.main}`;
                }}
                onBlur={(e) => {
                  const target = e.currentTarget;
                  target.style.outline = 'none';
                }}
              >
                <Typography
                  sx={{
                    ...theme.newTypography.label.regular.s,
                    color: theme.newPalette.grey[30],
                    lineHeight: theme.spacing(2.5),
                    textDecoration: 'underline',
                  }}
                >
                  {footerData.faq}
                </Typography>
              </Link>
            </Grid>
          )}
        </Grid>

        <Grid item xs>
          <Typography
            sx={{
              color: theme.newPalette.grey[50],
              ...theme.newTypography.label.regular.s,
              lineHeight: theme.spacing(2.5),
              textAlign: 'right',
            }}
          >
            {footerData.copyRight}
          </Typography>
        </Grid>
      </Grid>
    </Stack>
  );
};

export const PageFooter = ({ sx }: IFooter) => <GlobalPageFooter sx={sx} />;

export const NoAuthPageFooter = ({ sx }: IFooter) => <GlobalPageFooter sx={sx} />;
