import { m } from 'framer-motion';

// next
import Link from 'next/link';

// @mui
import { Button, Typography, Container, styled } from '@mui/material';

// layouts
import Layout from 'src/layouts';

// components
import { Metadata } from 'src/stories/components/Metadata';
import { MotionContainer, varBounce } from 'src/components/animate';

// assets
import { SeverErrorIllustration } from 'src/assets';

// ----------------------------------------------------------------------

const ContentStyle = styled('div')(({ theme }) => ({
  maxWidth: 480,
  margin: 'auto',
  minHeight: '100vh',
  display: 'flex',
  justifyContent: 'center',
  flexDirection: 'column',
  padding: theme.spacing(12, 0),
}));

// ----------------------------------------------------------------------

export default function Page500() {
  return (
    <Metadata title="500 Internal Server Error">
      <Container component={MotionContainer}>
        <ContentStyle sx={{ textAlign: 'center', alignItems: 'center' }}>
          <m.div variants={varBounce().in}>
            <Typography variant="h3" paragraph>
              500 Internal Server Error
            </Typography>
          </m.div>

          <m.div variants={varBounce().in}>
            <Typography sx={{ color: 'text.secondary' }}>
              There was an error, please try again later.
            </Typography>
          </m.div>

          <m.div variants={varBounce().in}>
            <SeverErrorIllustration sx={{ height: 260, my: { xs: 5, sm: 10 } }} />
          </m.div>

          <Link href="/" passHref>
            <Button size="large" variant="contained">
              Go to Home
            </Button>
          </Link>
        </ContentStyle>
      </Container>
    </Metadata>
  );
}

// ----------------------------------------------------------------------

Page500.getLayout = function getLayout(page: React.ReactElement) {
  return <Layout variant="logoOnly">{page}</Layout>;
};
