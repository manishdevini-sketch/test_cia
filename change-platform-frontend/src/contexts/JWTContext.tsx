'use client';

// react
import { createContext, ReactNode, useEffect, useReducer } from 'react';

// jwt
import jwt_decode from 'jwt-decode';

// utils
import axios from 'src/utils/axios';
import { isValidToken, setSession } from 'src/utils/jwt';

// @types
import { ActionMap, AuthState, AuthUser, JWTContextType } from 'src/@types/auth';

// msal
import { getSessionAccessToken } from 'src/auth/msal';

// ----------------------------------------------------------------------
/**
 * !! JWTContext is now unused, replaced with MsalContext
 */

enum Types {
  Initial = 'INITIALIZE',
  Login = 'LOGIN',
  Logout = 'LOGOUT',
  Register = 'REGISTER',
}

type JWTAuthPayload = {
  [Types.Initial]: {
    isAuthenticated: boolean;
    user: AuthUser | null;
    roles: string[] | null;
  };
  [Types.Login]: {
    user: AuthUser | null;
    roles: string[] | null;
  };
  [Types.Logout]: undefined;
  [Types.Register]: {
    user: AuthUser | null;
    roles: string[] | null;
  };
};

export type JWTActions = ActionMap<JWTAuthPayload>[keyof ActionMap<JWTAuthPayload>];

const initialState: AuthState = {
  isAuthenticated: false,
  isInitialized: false,
  user: null,
  roles: null,
};

const JWTReducer = (state: AuthState, action: JWTActions) => {
  switch (action.type) {
    case 'INITIALIZE':
      return {
        isAuthenticated: action.payload.isAuthenticated,
        isInitialized: true,
        user: action.payload.user,
        roles: action.payload.roles,
      };
    case 'LOGIN':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        roles: action.payload.roles,
      };
    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        roles: null,
      };

    case 'REGISTER':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        roles: action.payload.roles,
      };

    default:
      return state;
  }
};

const AuthContext = createContext<JWTContextType | null>(null);

// ----------------------------------------------------------------------

type AuthProviderProps = {
  children: ReactNode;
};

function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(JWTReducer, initialState);

  useEffect(() => {
    const initialize = async () => {
      try {
        const accessToken = await getSessionAccessToken();
        const user: AuthUser = jwt_decode(accessToken as string);

        if (accessToken && isValidToken(accessToken)) {
          setSession(accessToken);

          dispatch({
            type: Types.Initial,
            payload: {
              isAuthenticated: true,
              user,
              roles: user?.roles || null,
            },
          });
        } else {
          dispatch({
            type: Types.Initial,
            payload: {
              isAuthenticated: false,
              user: null,
              roles: null,
            },
          });
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err);
        dispatch({
          type: Types.Initial,
          payload: {
            isAuthenticated: false,
            user: null,
            roles: null,
          },
        });
      }
    };

    initialize();
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const login = async (instance, accounts) => {
    // console.log('logging in');
    // try {
    const accessToken = await getSessionAccessToken();
    const user: AuthUser = jwt_decode(accessToken as string);
    dispatch({
      type: Types.Login,
      payload: {
        user,
        roles: user?.roles || null,
      },
    });
    // } catch (err) {
    // console.error(err);
    // }
  };

  const register = async (email: string, password: string, firstName: string, lastName: string) => {
    const response = await axios.post('/api/account/register', {
      email,
      password,
      firstName,
      lastName,
    });
    const { accessToken, user } = response.data;

    localStorage.setItem('accessToken', accessToken);

    dispatch({
      type: Types.Register,
      payload: {
        user,
        roles: null,
      },
    });
  };

  const logout = async () => {
    setSession(null);
    localStorage.removeItem('accessToken');
    dispatch({ type: Types.Logout });
  };

  return (
    <AuthContext.Provider
      // eslint-disable-next-line react/jsx-no-constructed-context-values
      value={{
        ...state,
        method: 'jwt',
        login,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthProvider };
