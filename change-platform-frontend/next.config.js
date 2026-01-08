const { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } = require('next/constants');

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = (phase) => {
  // when started in development mode `next dev` or `npm run dev` OR production build for Dev environment
  const isLocalDev = phase === PHASE_DEVELOPMENT_SERVER;
  const buildEnv = process.env.ENV || 'localhost';
  /*const isDev = PHASE_PRODUCTION_BUILD && process.env.ENV === 'Dev';
  // when `next build` or `npm run build` is used
  const isDevTest = phase === PHASE_PRODUCTION_BUILD && process.env.ENV === 'DevTest';
  const isStaging = phase === PHASE_PRODUCTION_BUILD && process.env.ENV === 'Stage';
  const isUAT = phase === PHASE_PRODUCTION_BUILD && process.env.ENV === 'UAT';
  const isAlpha = phase === PHASE_PRODUCTION_BUILD && process.env.ENV === 'Alpha';
  const isBeta = phase === PHASE_PRODUCTION_BUILD && process.env.ENV === 'Beta';
  const isDemo = phase === PHASE_PRODUCTION_BUILD && process.env.ENV === 'Demo';
  const isPreProd = phase === PHASE_PRODUCTION_BUILD && process.env.ENV === 'PreProd';
  const isProd = phase === PHASE_PRODUCTION_BUILD && process.env.ENV === 'Prod';
  */
  const buildType = phase === PHASE_PRODUCTION_BUILD ? 'Production' : 'Development';

  console.log(`Build Type: ${buildType}`);
  console.log(`Build Target Env: ${buildEnv}`);

  const config = {
    images: {
      unoptimized: true,
    },
    typescript: {
      // !! WARN !!
      // Dangerously allow production builds to successfully complete even if
      // your project has type errors.
      // !! WARN !!
      // ignoreBuildErrors: true,
    },
    swcMinify: true,
    trailingSlash: false,
    eslint: {
      ignoreDuringBuilds: !isLocalDev,
    },
    productionBrowserSourceMaps: buildEnv !== 'Prod',
    compress: true,
    reactStrictMode: true,
    generateEtags: false,
    output: 'standalone',
    experimental: {
      forceSwcTransforms: true,
    },
    async redirects() {
      return [
        {
          source: '/cmp-my-programs/:programId/communications',
          destination: '/cmp-my-programs/:programId/change-interventions',
          permanent: true,
        },
        {
          source: '/cmp-my-programs/:programId/cmp-my-projects/:projectId/communications',
          destination:
            '/cmp-my-programs/:programId/cmp-my-projects/:projectId/change-interventions',
          permanent: true,
        },
        // {
        //   source:
        //     '/cmp-my-programs/:programId/cmp-my-projects/:projectId/communications/communication-detail/:commId',
        //   destination:
        //     '/cmp-my-programs/:programId/cmp-my-projects/:projectId/change-interventions/change-intervention-detail/:commId',
        //   permanent: true,
        // },
      ];
    },
  };

  return withBundleAnalyzer(config);
};
