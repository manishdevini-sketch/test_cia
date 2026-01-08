'use client';

import { m } from 'framer-motion';

// next
import Link from 'next/link';

// @mui
import { Button, Box, Container, Typography, Stack, StackProps, styled } from '@mui/material';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { MotionContainer, varFade } from 'src/components/animate';

// ----------------------------------------------------------------------
const RootStyle = styled(m.div)(({ theme }) => ({
  position: 'relative',
  backgroundColor: theme.palette.grey[400],
  [theme.breakpoints.up('md')]: {
    top: 0,
    left: 0,
    width: '100%',
    height: '100vh',
    display: 'flex',
    position: 'fixed',
    alignItems: 'center',
  },
}));
const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(
  ({ theme }) => ({
    zIndex: 10,
    maxWidth: 520,
    margin: 'auto',
    textAlign: 'center',
    position: 'relative',
    paddingTop: theme.spacing(15),
    paddingBottom: theme.spacing(15),
    [theme.breakpoints.up('md')]: {
      margin: 'unset',
      textAlign: 'left',
    },
  })
);
const HeroOverlayStyle = styled(m.img)({
  zIndex: 9,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  position: 'absolute',
});
// ----------------------------------------------------------------------
export default function HomeHero() {
  return (
    <MotionContainer>
      <RootStyle>
        <HeroOverlayStyle alt="overlay" src="/assets/overlay.svg" variants={varFade().in} />
        <Container>
          <ContentStyle>
            <m.div variants={varFade().inRight}>
              <Typography variant="h1" sx={{ color: 'common.white' }}>
                Welcome to the <br />
                Talent & Change Platform
              </Typography>
            </m.div>
            <m.div variants={varFade().inRight}>
              <Typography sx={{ color: 'common.white' }}>
                Deliver your change with confidence. The Talent & Change Platform provides change
                leaders and teams with the information, insights, and tools needed to efficiently
                and effectively plan and implement change.
              </Typography>
            </m.div>
            <m.div variants={varFade().inRight}>
              <Link href={PATH_PAGE.insightsDashboard} passHref>
                <Button
                  size="large"
                  variant="contained"
                  startIcon={<Iconify icon={'eva:flash-fill'} width={20} height={20} />}
                >
                  Live Preview
                </Button>
              </Link>
            </m.div>
          </ContentStyle>
        </Container>
      </RootStyle>
      <Box sx={{ height: { md: '100vh' } }} />
    </MotionContainer>
  );
}
