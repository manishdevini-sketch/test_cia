// @types
import { Roles } from 'src/@types/auth';

// hooks
import useAuth from 'src/hooks/useAuth';

const useRoles = () => {
  const { roles, isAuthenticated } = useAuth();

  const roleProvidesAccess = (allowedRoles: Roles[]): boolean =>
    // must have at least 1 role before checking allowedRoles
    isAuthenticated &&
    roles.length > 0 &&
    allowedRoles.some((allowedRole) => roles.includes(allowedRole));
  // does the user have the required role?
  return {
    roleProvidesAccess,
  };
};

export default useRoles;
