Please use Node v18.8.0

Using React version v18.2.

Check the `package.json` file for latest versions.

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, install all dependencies. Get node and yarn. Install npm and [nvm](https://github.com/nvm-sh/nvm).

Then, run the development server:

```bash
npm run i

nvm use 18 # make sure you use the version from above

npm run dev
```

Open [http://:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `src/app/<folder>/page.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `src/app/api/hello/route.tsx`.

## Configuration

Configuration for localhost is managed in `config.ts`.
Configuration for environments is managed by a macro-replacement tool, in `config_macro.ts`.
When adding a new config value, it must be added in both `config.ts` and in `config_macro.ts`.

## Authentication

Authentication and Access tokens are managed using the Microsoft Authentication Library (MSAL).

`src/guards/GuestGuard.tsx` - wraps login page, handles redirects to and from /cmp-login
`src/guards/AuthGuard.tsx` - wraps authenticated pages, handles redirects to /cmp-login
`src/contexts/MsalContext.tsx` - provides AuthContext and AuthProvider against MSAL, handles auth detection and msal events
`src/auth/msal.ts` - adapter and convenience methods for MSAL library
`src/hooks/useAuth.ts` - hook that provides access to the AuthContext, including user names and other account details.

## Role Management

Roles are defined in `src/@types/auth.ts` and `src/auth/role-access-groups.ts`.

Roles for a given account are assigned by Entra ID security groups, and attached to the access token.

By default, Developer roles are granted EnterpriseEditorAccess in `role-access-groups.ts` near the end of the file.

To simulate a specific role locally, comment out the line `SpecialRoles.Developer,` and uncomment that line in whichever role you are testing.

Roles are applied using `src/guards/RoleBasedGuard.tsx`, which provides both a component-hiding wrapper `RoleBasedGuard` and page-limiting HOC, `withRoleBasedGuard`.
The `useRoles()` hook's `roleProvidesAccess` function can also be used when a role needs to be checked without using a component.

## Run Storybook

To run the local server for the storybook:

```bash
npm run storybook
```

## Run Tests

To run the unit tests in the project:

```bash
npm run test
```

Note that the tests run in `--watch` mode. This means that they run continuously and watch for file changes.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!
