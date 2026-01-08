import { useContext } from 'react';

// use msal context
import { MsalContextType } from 'src/@types/auth';
import { AuthContext } from 'src/contexts/MsalContext';

// generic JWT-based login management
// import { AuthContext } from '../contexts/JWTContext';

// these contexts do not exist, but can be created if login provider is changed
// import { AuthContext } from '../contexts/Auth0Context';
// import { AuthContext } from '../contexts/FirebaseContext';
// import { AuthContext } from '../contexts/AwsCognitoContext';

// ----------------------------------------------------------------------

/**
 * makes the AuthContext created at runtime available in components.
 *
 *  The context includes:
 *
 *  - isAuthenticated, isInitialized: authentication state
 *  - accountInfo: current user's ESO account info (including first/last names)
 *  - landingPage: default homepage
 *  - roles: array of the current user's role assignments
 *    (these can be used for reference, for checking permissions use the useRoles() hook)
 * @returns MsalContextType
 */
function useAuth(): MsalContextType {
  const context = useContext(AuthContext);

  if (!context) throw new Error('Auth context must be used inside AuthProvider');
  return context;
}

export default useAuth;
