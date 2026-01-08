const { releaseNotesDownload } = require('../controller/VersionController')
const {
  middleware,
  InternalError,
  routeGuard,
  API_ROLES
} = require('@cp/common')
const Constant = require('../config/constant')
const sequelize = require('../config/database')

const contentTypeFile = (context, res) => {
  const {fileName} = context

  context.res.headers = {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename=${fileName}`,
  }
}

const handler = async function (context, req) {
  try {
    const { version } = context.req.query
    const releaseNotesFileName = Constant.ReleaseNotesFile + version
    const fileName = `${releaseNotesFileName}.pdf`
    context.fileName = fileName
    const response = await releaseNotesDownload(fileName)
    context.res.body = response.fileBuffer
  } catch (error) {
      throw new InternalError(error)
  }
}

module.exports = middleware(
  [
    routeGuard([
        API_ROLES.Developer,
        API_ROLES.EnterpriseAdminEditor,
        API_ROLES.EnterpriseAdminViewer,
        API_ROLES.OrganizationEditor,
        API_ROLES.OrganizationViewer,
        API_ROLES.ProgramEditor,
        API_ROLES.ProgramViewer,
        API_ROLES.ProjectEditor,
        API_ROLES.ProjectViewer
    ])
  ],
  handler,
  [contentTypeFile],
  sequelize,
  null
)
