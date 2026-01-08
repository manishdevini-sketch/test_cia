import { Roles } from 'src/@types/auth';

/**
 * Role Mappings
 * these objects map Role enums to explicit objects to simplify access grouping
 */

export const DefaultRoles = {
  // authenticated user
  USER: Roles.DEFAULT,
};

export const EnterpriseRoles = {
  // View + edit one organization in an enterprise
  ADMIN_EDITOR: Roles.ENTERPRISE_ADMIN_EDITOR,
  // View all organizations in an enterprise
  ADMIN_VIEWER: Roles.ENTERPRISE_ADMIN_VIEWER,
};

export const OrganizationRoles = {
  // View + edit one organization in an enterprise
  EDITOR: Roles.ENTERPRISE_ORG_EDITOR,
  // View one organization in an enterprise
  VIEWER: Roles.ENTERPRISE_ORG_VIEWER,
  // View + edit one program in an organization, no access to view other programs
  PROGRAM_EDITOR: Roles.ENTERPRISE_ORG_PROGRAM_EDITOR,
  // View one program in an organization, no access to view other programs
  PROGRAM_VIEWER: Roles.ENTERPRISE_ORG_PROGRAM_VIEWER,
  // View + edit a single project in a program. No access to program views.
  PROJECT_EDITOR: Roles.ENTERPRISE_ORG_PROGRAM_PROJECT_EDITOR,
  // View a single project in a program. No access to program views.
  PROJECT_VIEWER: Roles.ENTERPRISE_ORG_PROGRAM_PROJECT_VIEWER,
};

export const SpecialRoles = {
  // View + edit all orgs on local, staging and DEV environments
  Developer: Roles.DEVELOPER,
};

/**
 * Access Group Mappings
 *
 * Convenience objects for assigning access with RoleGuard
 * These groups are the cumulative result of role-mapping,
 * and are listed in order of least-restrictive to most-restrictive.
 *
 * for Developer access to any role group below,
 * uncomment the line SpecialRoles.Developer in that role group
 */

/**
 * all users have default access
 */
export const DefaultAccess: Roles[] = [DefaultRoles.USER];
export const DeveloperAccess: Roles[] = [SpecialRoles.Developer];

/**
 * Roles that have access to edit projects (not create)
 * PROJECT_EDITOR usually only has access to a single project,
 * therefore create projects requires ProgramEditorAccess
 */
export const ProjectEditorAccess: Roles[] = [
  EnterpriseRoles.ADMIN_EDITOR,
  OrganizationRoles.EDITOR,
  OrganizationRoles.PROGRAM_EDITOR,
  OrganizationRoles.PROJECT_EDITOR,
  SpecialRoles.Developer,
];
/**
 * Roles that have view-only access to projects
 * This can be seen as the least-restrictive set of roles.
 */
export const ProjectViewerAccess: Roles[] = [
  EnterpriseRoles.ADMIN_VIEWER,
  OrganizationRoles.VIEWER,
  OrganizationRoles.PROGRAM_VIEWER,
  OrganizationRoles.PROJECT_VIEWER,
  ...ProjectEditorAccess,
];

/**
 * Roles that have access to create & edit programs & projects
 */
export const ProgramEditorAccess: Roles[] = [
  EnterpriseRoles.ADMIN_EDITOR,
  OrganizationRoles.EDITOR,
  OrganizationRoles.PROGRAM_EDITOR,
  SpecialRoles.Developer,
];

/**
 * Roles that have access to view programs, including editors
 *
 */
export const ProgramViewerAccess: Roles[] = [
  EnterpriseRoles.ADMIN_VIEWER,
  OrganizationRoles.VIEWER,
  OrganizationRoles.PROGRAM_VIEWER,
  OrganizationRoles.PROJECT_VIEWER,
  ...ProgramEditorAccess,
];

/**
 * Roles that have access to all editing capabilities in an organization
 */
export const OrganizationEditorAccess: Roles[] = [
  EnterpriseRoles.ADMIN_EDITOR,
  OrganizationRoles.EDITOR,
  SpecialRoles.Developer,
];

/**
 *  Roles that have access to view organization-level content
 */
export const OrganizationViewerAccess: Roles[] = [
  OrganizationRoles.VIEWER,
  EnterpriseRoles.ADMIN_VIEWER,
  ...OrganizationEditorAccess,
  // SpecialRoles.Developer,
];

/**
 * Roles that have access to all editing capabilities in an enterprise
 */
export const EnterpriseEditorAccess: Roles[] = [
  EnterpriseRoles.ADMIN_EDITOR,
  SpecialRoles.Developer,
];

/**
 * Roles that have access to view enterprise level content
 */
export const EnterpriseViewerAccess: Roles[] = [
  EnterpriseRoles.ADMIN_VIEWER,
  ...EnterpriseEditorAccess,
  // SpecialRoles.Developer
];

/**
 * Roles that have access to the edit and delete functionality
 */
export const EditorAccess: Roles[] = [
  OrganizationRoles.EDITOR,
  ...ProgramEditorAccess,
  ...ProjectEditorAccess,
  ...EnterpriseEditorAccess,
];
