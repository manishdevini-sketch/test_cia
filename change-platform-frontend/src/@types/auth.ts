/**
 * Role to Data Structure Concepts
 *
 * Enterprise: top-level Client representation. Contains Organizations (1 or more), Users
 *   - Organization: Client Organization. Contains Programs, Projects
 *    - Program: Change Programs. Contains Projects, Stakeholders, Change Impacts, Communications
 *      - Project: Specific Program-level execution of change. Contains Stakeholders, Change Impacts, Communications
 *
 * Super: Defines access to view or modify top-level Enterprise & Organization details
 *  - Enterprise
 *  - Organization
 *
 * Developer - special role for development purposes.
 *
 * For more details see: https://changeplatform.atlassian.net/wiki/spaces/~6142f5fb8f2ada00695f2d67/pages/56131619/Role+based+access+management+RBAC
 */

import { AccountInfo } from '@azure/msal-browser';

/**
 * Roles enum defines role to string mappings,
 * used for mapping role strings returned in JWT token to role names
 */
export enum Roles {
  // View + edit all orgs on local, staging and DEV environments
  DEVELOPER = 'Developer_Access',

  // not used for application roles, defines access to the application in general
  DEFAULT = 'Default_Access',

  // View + edit one organization in an enterprise
  ENTERPRISE_ADMIN_EDITOR = 'EnterpriseAdmin_Editor_Access',
  // View all organizations in an enterprise
  ENTERPRISE_ADMIN_VIEWER = 'EnterpriseAdmin_Viewer_Access',

  // View + edit one organization in an enterprise
  ENTERPRISE_ORG_EDITOR = 'Organization_Editor_Access',
  // View one organization in an enterprise
  ENTERPRISE_ORG_VIEWER = 'Organization_Viewer_Access',

  /* SINGLE ORGANIZATION ROLES */
  ENTERPRISE_ORG_PROGRAM_EDITOR = 'Program_Editor_Access',
  ENTERPRISE_ORG_PROGRAM_VIEWER = 'Program_Viewer_Access',
  ENTERPRISE_ORG_PROGRAM_PROJECT_EDITOR = 'Project_Editor_Access',
  ENTERPRISE_ORG_PROGRAM_PROJECT_VIEWER = 'Project_Viewer_Access',
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ActionMap<M extends { [index: string]: any }> = {
  [Key in keyof M]: M[Key] extends undefined
    ? {
        type: Key;
      }
    : {
        type: Key;
        payload: M[Key];
      };
};

// used in JWTContext
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AuthUser = null | Record<string, any>;

// used in JWTContext
export type AuthState = {
  isAuthenticated: boolean;
  isInitialized: boolean;
  user: AuthUser | null;
  roles: string[] | null;
};

// msal account info
export type MsalEnterpriseAccount = {
  accountInfo: AccountInfo;
  enterpriseId?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
};

export type Consent = {
  appName: string;
  consent: boolean;
  consentGivenDate: string;
  consentValidDate: string;
  consentGivenTime: string;
  consentValidTime: string;
};

export type ClientInfo = {
  clientId: string;
  name: string;
  userInfoUId: string;
  consents: Consent[];
  logo?: string;
};

// used in MsalContext
export type MsalAuthState = {
  isAuthenticated: boolean;
  isInitialized: boolean;
  enterpriseUserAccount: MsalEnterpriseAccount | null;
  landingPage: string;
  roles: Roles[];
  isTokenAvailable: boolean;
  clientInfo: ClientInfo | null;
};

// used in MsalContext
export type MsalContextType = {
  // is the session authenticated
  isAuthenticated: boolean;
  // is the auth state detected
  isInitialized: boolean;
  // ESO user & account info
  enterpriseUserAccount: MsalEnterpriseAccount | null;
  // user's default landing page
  landingPage: string;
  // roles assigned by backend
  roles: Roles[];
  isTokenAvailable: boolean;
  clientInfo: ClientInfo | null;
};

// used in JWTContext
export type JWTContextType = {
  isAuthenticated: boolean;
  isInitialized: boolean;
  user: AuthUser;
  roles: string[] | null;
  method: 'jwt';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  login: (instance: any, accounts: any) => Promise<void>;
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => Promise<void>;
};
