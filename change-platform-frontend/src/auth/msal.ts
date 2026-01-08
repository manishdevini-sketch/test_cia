// role enum
import { Roles } from 'src/@types/auth';
// @azure/msal
import { PopupRequest } from '@azure/msal-browser/dist/request/PopupRequest';
import { SilentRequest } from '@azure/msal-browser/dist/request/SilentRequest';
// msal-common
import { AuthenticationResult, AccountFilter } from '@azure/msal-common';
// msal-browser
import {
  PublicClientApplication,
  InteractionRequiredAuthError,
  AccountInfo,
} from '@azure/msal-browser';

// jwt
import jwtDecode from 'jwt-decode';

// paths
import { PATH_AUTH } from 'src/routes/paths';

// config
import config from '@/config';

// Most functions in this file are used by MsalContext to populate AuthContext
// ----------------------------------------------------------------------

interface MsalConfig {
  auth: {
    clientId: string;
    authority: string;
    redirectUri: string;
  };
  cache: {
    cacheLocation: string;
    storeAuthStateInCookie: boolean;
    claimsBasedCachingEnabled: boolean;
  };
}

export interface UserAccountNames {
  // last, first
  full_name: string;
  // first name
  given_name: string;
  // last name
  family_name: string;
  // EID
  unique_name: string;
}

// Microsoft AAD Configurations
export const msalConfig: MsalConfig = {
  auth: {
    // Application (client) ID
    clientId: config.ssoClientId,

    // Authority URL
    authority: config.ssoAuthority,

    // Redirect URL
    redirectUri: config.ssoBaseUrl,
  },
  cache: {
    cacheLocation: 'localStorage',
    storeAuthStateInCookie: false,
    claimsBasedCachingEnabled: true,
  },
};

// this scope requests a token that works with the protected backend APIs
const protectedResourceScopes = {
  user_impersonation: [`api://${config.impersonationClientId}/user_impersonation`],
};
/**
 * default login request objects
 */
export const backendSilentLoginRequest: SilentRequest = {
  scopes: [...protectedResourceScopes.user_impersonation],
  account: undefined,
};

export const backendPopupLoginRequest: PopupRequest = {
  scopes: [...protectedResourceScopes.user_impersonation],
  prompt: 'select_account',
};

/**
 * this instance of msal PublicClientApplication is shared across the application
 * to preserve the token across all authenticated pages,
 * it must be imported by MSALContext to be initialized and applied to AuthProvider
 * see: https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/dev/lib/msal-browser/docs/acquire-token.md#use-a-single-publicclientapplication-instance
 */
export const msalInstance = new PublicClientApplication(msalConfig);

async function requestTokenPopup(): Promise<string | null> {
  try {
    const popupAuthResponse: AuthenticationResult =
      await msalInstance.acquireTokenPopup(backendPopupLoginRequest);
    msalInstance.setActiveAccount(popupAuthResponse.account);
    return popupAuthResponse.accessToken;
  } catch (e) {
    // if popup request fails, no token can be retrieved
    // may need to perform full login here
    return null;
  }
}

/**
 * requests an access token from the current account with the default application scopes (for backend access)
 * once a scope is established, it can't be changed without invalidating the token
 *
 * this may be returned instantly from cache, or requested silently if an account is set
 * if no currentAccount is set, a request using the msal popup will be attempted
 * @returns Promise<string|null> accessToken
 */
export async function getSessionAccessToken(fallbackToPopup = true): Promise<string | null> {
  const currentAccount = msalInstance.getActiveAccount();
  // if a current account exists, token can be acquired silently
  if (currentAccount) {
    try {
      const silentAuthResponse: AuthenticationResult = await msalInstance.acquireTokenSilent({
        ...backendSilentLoginRequest,
        account: currentAccount,
      });

      msalInstance.setActiveAccount(silentAuthResponse.account);

      // return access token if retrieve
      return silentAuthResponse.accessToken;
    } catch (e) {
      // if silent token request fails, try popup
      if (e instanceof InteractionRequiredAuthError && fallbackToPopup) {
        // fallback to interaction when silent call fails
        return await requestTokenPopup();
      }
    }
  }

  // if no currentAccount is set, a popup request must be sent
  return null;
}

/**
 * requests an access token for non-backend use (i.e. Graph, PowerBI)
 * @param scopes array of scopes to request for the token
 * @returns Promise<string|null> accessToken with requested scopes
 */
export async function getScopedAccessToken(scopes: string[]): Promise<string | null> {
  try {
    // this may not result in a network call if a cached token is available
    const silentAuthResponse: AuthenticationResult = await msalInstance.acquireTokenSilent({
      scopes,
    });
    // return access token if retrieve
    return silentAuthResponse.accessToken;
  } catch (e) {
    return null;
  }
}

/**
 *  Roles are mapped from the array of strings provided in the roles claim to an array of Roles enum values
 * @param accessToken
 * @returns Roles[] roles for currently signed-in account
 */
export function getAccountRolesSync(accessToken: string): Roles[] {
  try {
    // msal does not provide a decoder for access tokens that works
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const authToken: any = jwtDecode(accessToken);
    const roleStrings = authToken.roles;

    // map the strings in the array to Roles
    if (roleStrings) {
      const mappedRoles = roleStrings.map((roleString) => roleString as keyof typeof Roles);
      return mappedRoles;
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.log(e);
    return [];
  }

  return [];
}

/**
 * Roles are mapped from the array of strings provided in the roles claim to an array of Roles enum values
 * @returns Roles[] roles for currently signed-in account
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function getAccountRoles(): Promise<Roles[]> {
  const accessTokenString = await getSessionAccessToken();
  if (accessTokenString) return getAccountRolesSync(accessTokenString);
  // return null if no accessTokenString could be obtained
  return [];
}

/**
 * returns the AccountInfo object for the active account
 */
export function getAccountInfo(): AccountInfo | null {
  return msalInstance.getActiveAccount();
}

/**
 *
 * @param claim
 * @returns value of the token claim
 */
export function getAccountTokenClaim(claim: string): string | null {
  const account = msalInstance.getActiveAccount();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const claims: any = account?.idTokenClaims;
  if (!account || !claims) return null;
  return claims[claim] || null;
}

/**
 * gets the account name from the id token claims
 * @returns string account name, defaults to 'User'
 */
export function getAccountName(): string {
  const name = getAccountTokenClaim('name');
  const splitName = name?.split(',')[1];
  const givenName = getAccountTokenClaim('given_name');
  if (givenName) return givenName;
  if (splitName) return splitName;

  return name || 'User';
}

/**
 * get names attached to the access token
 * these names will not always be present in the ID token
 * @returns UserAccountNames|null;
 */
export function getAccountNamesSync(accessToken: string): UserAccountNames | null {
  try {
    // msal does not provide a decoder for access tokens that works
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const authToken: any = jwtDecode(accessToken);
    return {
      full_name: authToken.name,
      // default to account name if no first name (i.e. test accounts)
      given_name: authToken.given_name || authToken.name,
      family_name: authToken.family_name || '',
      unique_name: authToken.unique_name,
    };
  } catch (e) {
    // console.log(e);
  }
  return null;
}

/**
 * get names attached to the access token
 * these names will not always be present in the ID token
 * @returns Promise<UserAccountNames|null>
 */
export async function getAccountNames(): Promise<UserAccountNames | null> {
  const accessTokenString = await getSessionAccessToken();

  if (!accessTokenString) return null;

  return getAccountNamesSync(accessTokenString);
}

export function getAccountForApp() {
  const accountFilter: AccountFilter = {
    realm: config.ssoTenantId,
  };
  const account = msalInstance.getAccount(accountFilter);
  msalInstance.setActiveAccount(account);
  return account;
}

/**
 * handles MSAL login and sets active account on success
 * clears active account on error
 */
export async function login() {
  try {
    const authResult = await msalInstance.loginPopup(backendPopupLoginRequest);
    msalInstance.setActiveAccount(authResult.account);
  } catch {
    // if an error is thrown (i.e. login failed), clear the active account
    msalInstance.setActiveAccount(null);
  }
}

/**
 * handles MSAL logout for the active account
 */
export async function logout() {
  // clear the active account
  msalInstance.setActiveAccount(null);
  msalInstance.clearCache();
  localStorage.removeItem('redux-va');
  window.location.href = `${window.location.origin}${PATH_AUTH.login}`;
}

export const idleTime = 60; // ideal timeout in Minutes
