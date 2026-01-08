// ----------------------------------------------------------------------
function path(root: string, sublink: string) {
  return `${root}${sublink}`;
}

const ROOTS_AUTH = '';
const ROOTS_MYPROGRAM = '/cmp-my-programs/';
const ROOTS_DASHBOARD = '/insights-dashboard';

// ----------------------------------------------------------------------

export const PATH_AUTH = {
  root: ROOTS_AUTH,
  login: path(ROOTS_AUTH, '/cmp-login'),
  register: path(ROOTS_AUTH, '/register'),
  loginUnprotected: path(ROOTS_AUTH, '/login-unprotected'),
  registerUnprotected: path(ROOTS_AUTH, '/register-unprotected'),
  verify: path(ROOTS_AUTH, '/verify'),
  resetPassword: path(ROOTS_AUTH, '/reset-password'),
  newPassword: path(ROOTS_AUTH, '/new-password'),
};

export const PATH_PAGE = {
  rootPage: '/',
  page403: '/error',
  page404: '/error',
  page500: '/error',
  insightsDashboard: '/insights-dashboard',
  changeImpactsAnalysis: '/change-impacts-analysis',
  cmpCommunications: '/change-interventions',
  cmpLogin: '/cmp-login',
  gallup: '/gallup',
  gallupStrategy: '/gallup-strategy',
  gallupProfile: '/gallup-Profile',
  cmpMyPrograms: '/cmp-my-programs',
  cmpMyProjects: '/cmp-my-projects',
  ciDetail: '/change-impact-detail',
  cmpStakeholderAnalysis: '/stakeholder-analysis',
  stakeholderDetail: '/stakeholder-detail',
  bulkUpload: '/bulk-upload',
  createNewProject: '/create-new-project',
  createNewProgram: '/create-new-program',
  editProject: '/edit-project',
  editProgram: '/edit-program',
  previousUploads: '/previous-uploads',
  communicationDetail: '/communication-detail',
  faqs: '/faqs',
};

export const PATH_API = {
  paretosChat: '/api/paretos-chat',
  paretosFeedback: '/api/paretos-feedback',
  backendAdmin: '/admin',
  backendCI: '/changeimpact',
  backendComms: '/communications',
  backendStakeholder: '/stakeholder',
};

export const PATH_DASHBOARD = {
  root: ROOTS_DASHBOARD,
};

export const PATH_MYPROGRAM = {
  root: ROOTS_MYPROGRAM,
};

export const PATH_DOCS = 'https://docs-minimals.vercel.app/introduction';

export const PATH_PRIVACY_ACCENTURE = 'https://in.accenture.com/protectingaccenture/5422-2/';

export const PATH_PRIVACY_CLIENT = 'https://www.accenture.com/us-en/about/privacy-policy';
