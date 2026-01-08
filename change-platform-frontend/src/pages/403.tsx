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
import { ForbiddenIllustration } from 'src/assets';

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

export default function Page403() {
  return (
    <Metadata title="403 Forbidden">
      <Container component={MotionContainer}>
        <ContentStyle sx={{ textAlign: 'center', alignItems: 'center' }}>
          <m.div variants={varBounce().in}>
            <Typography variant="h3" paragraph>
              No permission
            </Typography>
          </m.div>

          <m.div variants={varBounce().in}>
            <Typography sx={{ color: 'text.secondary' }}>
              The page you&apos;re trying access has restricted access.
              <br />
              Please refer to your system administrator
            </Typography>
          </m.div>

          <m.div variants={varBounce().in}>
            <ForbiddenIllustration sx={{ height: 260, my: { xs: 5, sm: 10 } }} />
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

Page403.getLayout = function getLayout(page: React.ReactElement) {
  return <Layout variant="logoOnly">{page}</Layout>;
};
