'use client';

// react
import { createContext, ReactNode, useEffect, useReducer } from 'react';

// @types
import {
  ActionMap,
  MsalEnterpriseAccount,
  MsalAuthState,
  MsalContextType,
  Roles,
  ClientInfo,
} from 'src/@types/auth';

// msal
import {
  getAccountRolesSync,
  getAccountNamesSync,
  getSessionAccessToken,
  msalInstance,
  getAccountForApp,
} from 'src/auth/msal';
import { MsalProvider } from '@azure/msal-react';
import { AccountInfo, EventMessage, EventType } from '@azure/msal-browser';

// utils
import fetcher from 'src/utils/fetcher';

// routes
import { PATH_DASHBOARD, PATH_MYPROGRAM, PATH_API } from 'src/routes/paths';

// config
import config from '@/config';

// roles
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

// ----------------------------------------------------------------------

enum AuthStateActions {
  Initial = 'INITIALIZE',
  Login = 'LOGIN',
  Logout = 'LOGOUT',
  GetClientInfo = 'GETCLIENTINFO',
}

type MsalAuthPayload = {
  [AuthStateActions.Initial]: {
    isAuthenticated: boolean;
    isInitialized: boolean;
  };
  [AuthStateActions.Login]: {
    isTokenAvailable: boolean;
    roles: Roles[];
    landingPage: string;
    enterpriseUserAccount: MsalEnterpriseAccount;
  };
  [AuthStateActions.GetClientInfo]: {
    isAuthenticated: boolean;
    clientInfo: ClientInfo | null;
  };
  [AuthStateActions.Logout]: {
    isAuthenticated: boolean;
  };
};

/**
 * maps MsalAuthPayload types to actions that can be called by the reducer
 */
export type MsalActions = ActionMap<MsalAuthPayload>[keyof ActionMap<MsalAuthPayload>];

/**
 * the default state of the AuthContext
 */
const initialState: MsalAuthState = {
  isAuthenticated: false,
  isInitialized: false,
  // users default to My Programs as the landing page
  landingPage: PATH_MYPROGRAM.root,
  roles: [],
  enterpriseUserAccount: null,
  isTokenAvailable: false,
  clientInfo: null,
};

/**
 * handles state updates for the context
 *
 * @param state current version of state
 * @param action payload containing state updates
 * @returns
 */
const MsalReducer = (state: MsalAuthState, action: MsalActions) => {
  switch (action.type) {
    case AuthStateActions.Initial:
      return {
        ...state,
        isAuthenticated: action.payload.isAuthenticated,
        isInitialized: action.payload.isInitialized,
        landingPage: initialState.landingPage,
        roles: initialState.roles,
      };
    case AuthStateActions.Login:
      return {
        ...state,
        isInitialized: true,
        isTokenAvailable: true,
        roles: action.payload.roles,
        landingPage: action.payload.landingPage,
        enterpriseUserAccount: action.payload.enterpriseUserAccount,
      };
    case AuthStateActions.GetClientInfo:
      return {
        ...state,
        isAuthenticated: true,
        clientInfo: action.payload.clientInfo,
      };
    case AuthStateActions.Logout:
      return {
        ...state,
        isAuthenticated: false,
        isInitialized: true,
        landingPage: initialState.landingPage,
        roles: initialState.roles,
        enterpriseUserAccount: null,
        clientInfo: null,
      };
    default:
      return state;
  }
};

/**
 * the AuthProvider requires a children element
 */
type AuthProviderProps = {
  children: ReactNode;
};

/**
 * creates the auth contet
 */
const AuthContext = createContext<MsalContextType | null>(null);

// initialize the PublicClientApplicationInstance and enable events
// this instance is shared among components and utility functions
msalInstance.initialize().then(() => {
  // Optional - This will update account state if a user signs in from another tab or window
  msalInstance.enableAccountStorageEvents();
});

// ----------------------------------------------------------------------

/**
 * AuthProvider
 * default state is initialized, but not authenticated
 * on page load, auth state is updated as soon as access token is retrieved, or logged-out state is detected
 * listens for auth state changes via MSAL events, to handle login and logout events
 */
function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(MsalReducer, initialState);

  async function getClientInfo() {
    let clientInfo;

    try {
      const response = await fetcher(`${config.apiBaseUrl}${PATH_API.backendAdmin}/v3/user-info`);

      if (response.success) {
        clientInfo = response.data[0];
      } else {
        console.error(response.error);
        clientInfo = null;
      }
    } catch (error) {
      console.error(error);
      clientInfo = null;
    }
    return clientInfo;
  }

  useEffect(() => {
    if (!state.isTokenAvailable) return;

    const fetchClientInfo = async () => {
      const clientInfo = await getClientInfo();
      if (clientInfo) {
        dispatch({
          type: AuthStateActions.GetClientInfo,
          payload: {
            ...state,
            isAuthenticated: true,
            clientInfo,
          },
        });
      }
    };

    fetchClientInfo();
  }, [state.isTokenAvailable]);

  // constructs a payload to send for the LOGIN state
  // this payload is used both by msal loginSuccess callback (after login succeeds)
  // and by initializeAuthState() (detecting if session exists on reload/deeplink)
  const getAccountDetailsPayload = (accessToken: string, accountInfo: AccountInfo) => {
    const roles = getAccountRolesSync(accessToken);
    const accountNames = getAccountNamesSync(accessToken);
    // update the landing page only for OrganizationViewer roles

    const useDashboardLandingPage =
      config.insightsDashboardEnabled && OrganizationViewerAccess.some((r) => roles.includes(r));

    return {
      isTokenAvailable: true,
      landingPage: useDashboardLandingPage ? PATH_DASHBOARD.root : PATH_MYPROGRAM.root,
      roles,
      enterpriseUserAccount: {
        accountInfo,
        enterpriseId: accountNames?.unique_name,
        firstName: accountNames?.given_name,
        lastName: accountNames?.family_name,
        fullName: accountNames?.full_name,
      },
    };
  };

  /* map callback events from MSAL, to detect various states during login */
  useEffect(() => {
    const callbackId = msalInstance.addEventCallback((message: EventMessage) => {
      switch (message.eventType) {
        // fired when login succeeds, before active account is updated
        case EventType.LOGIN_SUCCESS:
          // update state on login success
          if (!state.isAuthenticated) {
            // message payload contains the access token and account info
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const authResponse: any = message.payload;
            const dispatchPayload = getAccountDetailsPayload(
              authResponse?.accessToken,
              authResponse.accountInfo
            );
            // update state with login success including roles
            dispatch({
              type: AuthStateActions.Login,
              payload: dispatchPayload,
            });
          }
          break;
        case EventType.ACCOUNT_REMOVED:
          // respond to logout in other tabs
          // Update state to logged out status
          dispatch({
            type: AuthStateActions.Logout,
            payload: {
              isAuthenticated: false,
            },
          });
          break;
        case EventType.ACCOUNT_ADDED:
          // fired when account is logged into elsewhere, such as another tab
          break;
        case EventType.ACTIVE_ACCOUNT_CHANGED:
          // fired when active account changes, such as when another account is picked from the list during login
          break;
        case EventType.ACQUIRE_TOKEN_SUCCESS:
          // fired when ANY access token is retrieved.
          // some access tokens are single-use for other APIs and do not contain roles
          // update state only if not already authenticated
          if (!state.isAuthenticated) {
            // message payload contains the access token and account info
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const authResponse: any = message.payload;
            const dispatchPayload = getAccountDetailsPayload(
              authResponse?.accessToken,
              authResponse.accountInfo
            );
            // update state with login success only if roles are attached
            if (dispatchPayload.roles.length > 0) {
              dispatch({
                type: AuthStateActions.Login,
                payload: dispatchPayload,
              });
            }
          }
          break;
        default:
          break;
      }
    });

    return () => {
      // unregister callback when component unmounts
      if (callbackId) {
        msalInstance.removeEventCallback(callbackId);
      }
    };
  }, []);

  /* set the state of the AuthProvider when loading the page without a login event */
  useEffect(() => {
    const initializeAuthState = async () => {
      try {
        // is there an account in cache for this app
        const account = getAccountForApp();
        // if there is not, app state is signed out
        if (account === null) {
          dispatch({
            type: AuthStateActions.Initial,
            payload: {
              isAuthenticated: false,
              isInitialized: true,
            },
          });
          return;
        }

        // if there is an account, and an access token can be retrieved, a session is active
        const accessToken = await getSessionAccessToken(false);

        if (accessToken !== null) {
          // update context state to LOGIN
          dispatch({
            type: AuthStateActions.Login,
            payload: getAccountDetailsPayload(accessToken, account),
          });
        } else {
          // no access token available
          // update state to initialized & unauthenticated
          // this should result in a redirect to login
          dispatch({
            type: AuthStateActions.Initial,
            payload: {
              isAuthenticated: false,
              isInitialized: true,
            },
          });
        }
      } catch (err) {
        // update state to initial, unauthenticated state if an error was caught
        dispatch({
          type: AuthStateActions.Initial,
          payload: {
            isAuthenticated: false,
            isInitialized: true,
          },
        });
      }
    };

    initializeAuthState();
  }, []);

  // AuthProvider is wrapped in MsalProvider to provide access to the msalInstance in child components
  return (
    <MsalProvider instance={msalInstance}>
      <AuthContext.Provider
        // eslint-disable-next-line react/jsx-no-constructed-context-values
        value={{
          ...state,
        }}
      >
        {children}
      </AuthContext.Provider>
    </MsalProvider>
  );
}

export { AuthContext, AuthProvider };
