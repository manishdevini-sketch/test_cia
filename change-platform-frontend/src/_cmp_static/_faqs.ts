export const faqTitle = 'How can we help you?';
export const faqDescription =
  'Search or scroll through our frequently asked questions for immediate support and advice about Reinvention Navigator, it’s features, and how it works.';
export const faqBrowse = 'Browse FAQs by category';
export const faqContactTitle = 'Couldn’t find what you were looking for?';
export const faqContactDescription = 'Our support team is here to help!';
export const faqContactButton = 'Contact support';
const email = 'customer.navigators@accenture.com';
const subject = `Support Request Reinvention Navigator Version 1.3.0 – Client1`;
const body =
  'Dear User,\n\nPlease provide a brief description and screenshots of the issue you encounter (bug report, technical issue, missing editing rights, etc.), its urgency, your location or any additional information and feedback to help us assist you as soon as possible.\n\nThank you for your cooperation.\n\nYour Reinvention Navigator Support Team';
const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const faqs = [
  {
    title: 'About Reinvention Navigator',
    description: 'See how Reinvention Navigator helps your organization navigate change.',
    cta: 'Go to category',
    icon: 'material-symbols:menu-book',
    faqData: [
      {
        question: `What is Reinvention Navigator?`,
        answer: `<p>The answer to that question depends upon your role. Regardless of role, Reinvention Navigator integrates data, automates visualizations, and provides insights, recommendations, and alerts at inform change management decision making, drive change adoption, and help enterprises better navigate reinvention.</p>
        <br>
        <p>It also includes Corbis, an AI-powered conversational interface that helps you reveal patterns in change data. Corbis generates insights, recommendations, and actions designed to increase change adoption and transformation value realization.</p>`,
      },
      {
        question: `How can I benefit from Reinvention Navigator as an organization leader or stakeholder?`,
        answer: `<p><strong>At a strategic level, leaders/stakeholders can:</strong></p>
        <ul>
        <li><strong>Visualize critical insights</strong> with an integrated, holistic view of transformation across your entire organization.</li>
        <li><strong>Realize value faster</strong> with accelerated decision-making based on data- and AI-informed insights and recommendations.</li>
        <li><strong>Sustain organizational change</strong> by building the resiliency that comes from teams being more open and agile during change.</li>
        </ul>`,
      },
      {
        question: `How can I benefit from Reinvention Navigator as a change practitioner?`,
        answer: `<p><strong>At an operational level, change practitioners can:</strong></p>
        <ul>
        <li><strong>Input data easier</strong> with templatized data collection that frees up time for other change management tasks.</li>
        <li><strong>Find hidden change levers</strong> that affect or cause employee change resistance, apathy, adoption and success.</li>
        <li><strong>Learn proven best practices</strong> from Accenture’s vast library of transformation experience that you can apply every day.</li>
        </ul>`,
      },
      {
        question: `How can I benefit from Reinvention Navigator as an employee?`,
        answer: `<p><strong>At a change experience level, employees can:</strong></p>
        <ul>
        <li><strong>Stay informed</strong> with timely communications that keep you updated about upcoming change and necessary actions.</li>
        <li><strong>Connect change to your work</strong> positively by understanding how change affects and benefits your daily tasks and workflow.</li>
        <li><strong>Be more supported</strong> by leadership who are strategically driving change decisions and employee involvement using data, feedback, and research.</li>
        </ul>`,
      },
      {
        question: `How do I use Reinvention Navigator in my daily business?`,
        answer: `<p>Reinvention Navigator integrates change management into daily business operations:</p>
        <ol>
        <li><strong>Speed daily decisioning.</strong> Reinvention Navigator is your transformation data, insights, and recommendations hub. Everything is in one place.</li>
        <li><strong>Stay on top of activities.</strong> Automated visualizations and alerts help stakeholders and change practitioners see who needs comms support, leadership engagement, and change intervention fast.</li>
        <li><strong>Get instant expert insights.</strong> An AI-powered insights engine surfaces change data patterns that inform insights to act on. It powers Corbis too, an AI virtual agent that answers questions about projects, using features, and change management.</li>
        <li><strong>Use more data—smarter.</strong> Aggregate internal, external, and ecosystem data for a more accurate view of how change is truly affecting your teams and organization. </li>
        <li><strong>Act confidently.</strong> Insight-driven recommendations, informed by proprietary analytics, help leadership and change practitioners see and weigh organizational readiness vs. resistance to change—and then act on it.</li>
        </ol>`,
      },
      {
        question: `How does Reinvention Navigator integrate with our existing change systems and change processes?`,
        answer: `Reinvention Navigator works with a range of existing digital products and aligns with familiar change management processes to seamlessly integrate with your systems and teams.`,
      },
      {
        question: `How does Reinvention Navigator integrate with other Accenture assets such as InsightScan, TGPS, Gallup, etc.?`,
        answer: `<p>Reinvention Navigator can and will integrate with a variety of assets. The following Accenture tools have current or planned integrations:</p>
        <br>
        <strong>TGPS:</strong> Visualize how every stakeholder group is handling change. Understand what’s working and what issues to target with interventions.
        <br>
        <strong>InsightScan:</strong> Reveal how teams are reacting to change. Are they in the Fear, Apathy, Comfort, or Flow Zone based on psychological safety and motivational drivers.
        <br>
        <strong>ThinkTank:</strong> Templatize team learning plus workshop collaboration for activities like change impact analysis, communications planning, stakeholder analysis, and more.
        <br>
        <strong>Momentum:</strong> Keep teams moving toward change success by clearly defining your change vision and program/project initiatives—and how they relate to change readiness and value realization metrics. `,
      },
      {
        question: `What external tools work with Reinvention Navigator?`,
        answer: `<p>Accenture is working on potential future tool integrations with a number of partners:</p>
        <br>
        <p><strong>Gallup:</strong> Assess and apply team and individual strengths into your change programs and projects using CliftonStrengths® assessments.</p>
        <br>
        <p><strong>BetterUp:</strong> Use AI to recommend coaching strategies you can use to help your teams better navigate their change experiences.</p>
        <br>
        <p><strong>OrgVue:</strong> Easily import OrgVue stakeholder group/role definitions and data for use in Reinvention Navigator.</p>`,
      },
      {
        question: `Does Accenture support my change management team in using Reinvention Navigator?`,
        answer: `Yes. Accenture can help you align Reinvention Navigator to your specific change situations, requirements, and change management team—ensuring continuity and efficiency in your operations during transformation.`,
      },
      {
        question: `How will Reinvention Navigator evolve in the future?`,
        answer: `Reinvention Navigator is designed to evolve as change transformation and your enterprise evolve. Accenture is continuously expanding its features integrations, AI model, and knowledge database, so it becomes an even more powerful insight and advisory platform for reinvention.`,
      },
      {
        question: `I am missing a feature or functionality. Can I hand in feedback and/or a request for future improvements?`,
        answer: `Accenture values your feedback as a cornerstone of the product development process. Feedback and requests are regularly reviewed by our Customer Success & Sales team, and client-driven enhancements are prioritized. Provide feedback at: <a href="${mailtoLink}">customer.navigators@accenture.com</a>`,
      },
    ],
  },
  {
    title: 'Getting started',
    description: 'Set up and start working with Reinvention Navigator and its features.',
    cta: 'Go to category',
    icon: 'ic:baseline-outlined-flag',
    faqData: [
      {
        question: `What does my assigned role in Reinvention Navigator mean? And what does it allow me to do?`,
        answer: `<p>Your assigned role determines your access and permissions. </p>
        <br>
        <p>Roles are hierarchical. If assigned editor or viewer rights at a higher level, you have lower-level rights as well. </p>
        <br>
        <p><strong>Organization editor:</strong></p>
        <p><strong>Access:</strong> View and manage data of all programs and projects within your specific organization.</p>
        <br>
        <p><strong>Permissions:</strong> Create, edit, and delete stakeholder groups, change impacts, communications, program, and project-related data in your organization.</p>
        <br>
        <p><strong>Program editor:</strong></p>
        <p><strong>Access:</strong> View and manage data related to specific programs that you are assigned to.</p>
        <br>
        <p><strong>Permissions:</strong> Create, edit, and delete program-specific data, including projects, stakeholder groups, change impacts, and communications within your assigned programs.</p>
        <br>
        <p><strong>Project editor:</strong></p>
        <p><strong>Permissions:</strong> Create, edit, and delete project-specific data, including stakeholder groups, change impacts, and communications within your assigned projects.</p>
        <br>
        <p><strong>Enterprise admin:</strong></p>
        <p><strong>Access:</strong> Comprehensive access across all organizations in your enterprise.</p>
        <br>
        <p><strong>Permissions:</strong> Full control to manage data, assign roles, and configure settings across your enterprise. You can create, edit, and delete any data within Reinvention Navigator.</p>
        <br>
        <p>If you have any questions about your role or need further clarification, contact your administrator.</p>`,
      },
      {
        question: `How do I change my role?`,
        answer: `<p>Changing your role in Reinvention Navigator requires administrator assistance. Here are the steps:</p>
        <br>
        <p><p><strong>Contact admin or support.</strong></p>
        Reach out to your administrator or the support team first.</p>
        <br>
        <p><strong>Provide details.</strong></p>
        <p>Include your current role, desired role, and the reason for the change.</p>
        <br>
        <p><strong>Verify role change.</strong></p>
        <p>Log in to Reinvention Navigator and verify that your role has been updated. Check your permissions and access to ensure correct.</p>
        <br>
        <p><strong>Review training materials and resources.</strong></p>
        <p>If your new role comes with additional responsibilities, review training materials and resources.</p>
        <br>
        <p>If you encounter any issues, contact your administrator or support team for assistance. `,
      },
      {
        question: `Where does the data in Reinvention Navigator come from?`,
        answer: `<p>Data used by Reinvention Navigator can come from a variety of sources:</p>
        <ol>
        <li><strong>Integrated data lake</strong> that is pre-seeded with current, leading change data and recommendations.</li>
        <li><strong>Internal, external, and ecosystem data</strong> sources that can provide a more accurate and comprehensive data view.</li>
        </ol>
        <p>This combination helps identify patterns of organizational readiness and resistance and surfaces actionable insights.</p>`,
      },
      {
        question: `How do I perform a stakeholder analysis in Reinvention Navigator?`,
        answer: `<p>Reinvention Navigator has dedicated pages, visualizations, and tables where you can analyze stakeholders in context with your programs and projects. They help you understand the state of your stakeholders during change and provide recommended actions to improve that state.</p>
        <ol>
        <li>Input data: Upload the completed Add Stakeholder Template into Reinvention Navigator to manually add stakeholder data. To perform a bulk data upload, click “Manage data” in the top navigation. Follow the instructions.</li>

        <li>Validate and refine: On the dedicated stakeholder analysis page, cross-check and refine stakeholder data for accuracy.</li>

        <li>Analyze and prioritize: Use the analysis features and stakeholder prioritization graph to understand and prioritize stakeholders based on their impact and influence.</li>

        <li>Set up a communications plan directly in Reinvention Navigator that is easy to follow and makes you communications trackable.</li>

        <li>Need to adjust stakeholder data? Upload an adjusted template or change stakeholder data manually by using the edit function.</li>
        </ol>`,
      },
      {
        question: `How do I perform a change impact analysis in Reinvention Navigator?`,
        answer: `<p>Performing a change impact analysis in Reinvention Navigator involves several key steps:</p>
        <ol>
        <li><strong>Input data:</strong> Use the Add Change Impact Template to manually collect data on each change impact—including impact title, summary, degree of impact, and affected stakeholder groups. Or, to perform a bulk data upload, click “Manage data” in the top navigation. Follow the instructions.</li>

        <li> <strong>Categorize and rank impacts:</strong> Assess the significance of each impact. Rank them very high, high, medium, low, very low.</li>

        <li><strong>Assess perception:</strong> Evaluate stakeholder perceptions as positive, neutral, or negative.</li>

        <li><strong>Analyze data:</strong> Use analysis features to understand the distribution and significance of change impacts.</li>

        <li><strong>Monitor and adjust:</strong> Utilize the change impacts summary visualization to track the number and average score of change impacts over time. Adjust change management plans to prioritize high-impact areas.</li>

        <li><strong>Develop and execute interventions:</strong> Plan and implement change management interventions like engagement activities and training sessions. Continuously monitor the effectiveness of interventions. Adjust as needed.</li>
        </ol>`,
      },
      {
        question: `How do I plan communications for a specific project in Reinvention Navigator?`,
        answer: `<p>Planning communications for a project in Reinvention Navigator involves these steps:</p>
        <ol>
        <li><strong>Define objectives:</strong> Set goals and key messages for the communication activity.</li>

        <li><strong>Identify stakeholders:</strong> Specify target stakeholders/personas.</li>

        <li><strong>Assign roles:</strong> Identify the owner and sender/organizer of the communication.</li>

        <li><strong>Select channels and mediums:</strong> Choose appropriate communication channels and specify content type or event.</li>

        <li><strong>Schedule activities:</strong> Set start and end dates. Determine the frequency of activities.</li>

        <li><strong>Plan content:</strong> Develop the necessary communication materials.</li>

        <li><strong>Monitor engagement:</strong> Track engagement levels. Assess the impact of the communications.</li>

        <li><strong>Visualize communications:</strong> Use the planned communications visualization to ensure your volume of communications matches the planned intensity of change.</li>
        </ol>`,
      },
      {
        question: `Where do the insights and recommendations within Reinvention Navigator come from? Can I trust them?`,
        answer: `<p>The insights and recommendations within Reinvention Navigator are based on comprehensive data from various templates, inputs, and a knowledge database—that is analyzed using AI and advanced algorithms—and informed by industry best practices and change management principles. Tools like the stakeholder prioritization graph, and others, help you understand complex data relationships and prioritize actions—based on data. The platform ensures accuracy through continuous validation, transparency in its methodology, and user feedback. </p>
        <br>
        <p>NOTE: The AI insights engine is smart, but it is continually learning. You should always maintain the role of change management expert and final decision maker. </p>`,
      },
      {
        question: `Where can I find the virtual agent and what can I use it for?`,
        answer: `<p>Reinvention Navigator is the home of Corbis, an AI virtual agent that will help you to navigate change, it’s topics, and assist you in your change management tasks. </p>

        <p>Ask Corbis anything you want to know about Reinvention Navigator, change management knowledge, and your programs or projects.</p>
        <br>
        <p><strong>You can use Corbis to:</strong></p>
        <ul>
        <li>Get insights and strategies for driving change in your organization.</li>

        <li>Learn best practices to navigate complex transformations successfully.</li>

        <li>Access high-level information and trends on various topics related to change leadership.</li>

        <li>Receive support for decision-making processes with relevant information and concept clarification.</li>
        </ul>
        <br>
        <p>NOTE: Corbis is continuously learning. It provides knowledgeable answers. But you may not get answers to everything.</p>
        <br>
        <p>Corbis is easy to find. Look for the chat speech bubble at the bottom left of every page to start a conversation. Also, look for “Ask Corbis” buttons throughout Reinvention Navigator to trigger chats about specific topics. </p>`,
      },
      {
        question: `Where do I find more learning material about Reinvention Navigator?`,
        answer: `<p>You can start by reading through the Stage Zero Deck at: <a href="https://kxdocuments.accenture.com/contribution/b1e307c8-ee90-4483-abb3-65e2ef0f749e">https://kxdocuments.accenture.com/contribution/b1e307c8-ee90-4483-abb3-65e2ef0f749e</a>. </p>
        <br>
        <p>For any follow-up questions, reach out to: <a href="${mailtoLink}">customer.navigators@accenture.com</a>. </p>
        <br>
        <p>We’ll help you qualify your opportunity.<p>`,
      },
      {
        question: `I would like to have a proper onboarding session. Who can I contact?`,
        answer: `<p>Accenture provides extensive onboarding sessions for everyone working with Reinvention Navigator. </p>
        <br>
        <p>If you missed your onboarding session, or want to repeat it to deepen your knowledge, contact <a href="${mailtoLink}">customer.navigators@accenture.com</a>.</p>
        <br>
        <p>Have a specific, detailed question about a functionality or how to use Reinvention Navigator? Contact <a href="${mailtoLink}">customer.navigators@accenture.com</a></p>
        <br>  
        <p>If you are not working with Reinvention Navigator yet, but want your team to do so, contact <a href="${mailtoLink}">customer.navigators@accenture.com</a>.</p>`,
      },
    ],
  },
  {
    title: 'Manage data (editors and admins only)',
    description:
      'Discover how to upload, input, and edit your change data effectively and efficiently.',
    cta: 'Go to category',
    icon: 'mdi:code-brackets',
    faqData: [
      {
        question: `Can I manage data in Reinvention Navigator?`,
        answer: `<p>In Reinvention Navigator, data management capabilities are restricted to specific user roles to ensure data integrity and security:</p>
        <br>
        <p><strong>Editors and admins:</strong></p>
        <br>
        <p><strong>Organization Editors</strong> have editor rights in their organization. They can manage stakeholder group, change impact, communications, project, and program related data.</p>
        <br>
        <p><strong>Program editors</strong> are assigned to specific programs and have rights to manage data in those programs.</p>
        <br>
        <p><strong>Project editors</strong> have editor rights on specific projects and can manage project-related data.</p>
        <br>
        <p><strong>Administrators:</strong></p>
        <br>
        <p><strong>Enterprise admins</strong> have comprehensive access to manage data across all organizations in the enterprise. They can also assign and manage roles.</p>
        <br>
        <p><strong>Super admins</strong> have full access to manage all data within the platform, across all organizations, programs, and projects.<p>
        <br>
        <p><strong>Key points:</strong></p>
        <br>
        <p><strong>Role-based access control</strong> permits only users with the appropriate roles and permissions can create, edit, or delete data, ensuring that data management is secure and controlled.</p>
        <br>
        <p><strong>Data integrity</strong> restricts data management to authorized roles. It maintains accuracy and integrity of the information in the platform.</p>
        <br>
        <p><strong>Custom permissions,</strong> in some cases, can be set to let specific users manage certain data sets.</p>
        <br>
        <p>By assigning roles carefully, Reinvention Navigator ensures data is securely managed</p>
        <br>
        <p>Need to adjust permissions or have questions about data management roles? Contact your administrator.</p>`,
      },
      {
        question: `What kind of data can I manage within Reinvention Navigator?`,
        answer: `<p>Reinvention Navigator is designed to ingest, aggregate, analyze, and visualize change data for your organization.</p>
        <br>
        <p>You can create change programs with multiple related change projects. For each project, you can manage data and information about stakeholders, change impacts and communications. All data, managed in context with a project, gets aggregated in its related program and organization level.</p>
        <br>
        <p>Here are examples of data types that you can manage:</p>
        <br>
        <p><strong>Stakeholders:</strong></p>
        <ul>
        <li>Information and sentiment about how different stakeholder groups are affected by a change.</li>

        <li>Details such as group personas, descriptions, motivations, and concerns.</li>
        </ul>

        <p><strong>Change impacts:</strong></p>
        <ul>
        <li>Data related to the potential effects of changes within your organization.</li>

        <li>Descriptions of the impact, affected areas, and risks.</li>
        </ul>
        <p><strong>Communications:</strong></p>
        <ul>
        <li>Details of communication plans and messages related to a change.</li>

        <li>Information about communication content, target audiences, delivery methods, and scheduling.</li>
        </ul>
        <p><strong>Projects:</strong></p>
        <ul>
        <li>Overall project data, including objectives, timelines, and key milestones.</li>
        <ul>
        <p><strong>Programs:</strong></p>
        <ul>
        <li>Aggregated data from multiple projects under a single program.</li>

        <li>Insights and summaries that help manage large-scale changes.</li>
        </ul>`,
      },
      {
        question: `How do I upload, download, and manage data? How does it work?`,
        answer: `<p>You manage large amounts of data by uploading or downloading multiple records at once. This is useful for handling extensive datasets, ensuring data accuracy, and saving time over manual entry.<p>
        <br>
        <p><strong>How it works:</strong></p>
        <br>
        <p><strong>Download the template: </strong></p>
        <p>Start by downloading the Manage Data Template for the platform. This template is designed to ensure data accuracy and completeness, with structured instructions and pre-filled example data.</p>
        <br>
        <p><strong>Enable macros:</strong></p>
        <p>Before filling in the template, enable macros to allow for validation features. Instructions are provided in the template.</p>
        <br>
        <p><strong>Fill in required columns/fields:</strong></p>
        <p>Populate all required columns in the template, adhering to specified character limits and data types. Mandatory fields are highlighted in grey, optional fields in yellow, and conditional fields in green.</p>
        <br>
        <p><strong>Validation process:</strong></p>
        <p>After entering your data, click the “validate” button to check for errors. The template will highlight any issues. Hover over red corners for error details. Make necessary corrections, and validate again until no errors remain.</p>
        <br>
        <p><strong>CSV export:</strong></p>
        <p>Once your data is validated, export it to a CSV file. Do not make any changes to the exported CSV file to avoid errors during upload.</p>
        <br>
        <p><strong>Upload to Reinvention Navigator:</strong></p>
        <p>Return to Reinvention Navigator and and click “Manage data” in the top navigation bar. Follow the instructions and upload the validated CSV file. For large data volumes, there may be a delay.</p>
        <br>
        <p><strong>Guidelines for file handling:</strong></p>
        <p>Follow the guidelines strictly. Do not delete any rows, columns, or tabs in the template, and avoid renaming sheet tabs or the file.</p>`,
      },
      {
        question: `How can I add single stakeholder groups, change impacts, and communications?`,
        answer: `<p>Adding individual stakeholder groups, change impacts, and communications in Reinvention Navigator is simple when you use the appropriate “Action” buttons and select “Add event”. Here’s how:</p>
        <br>
        <p><strong>Navigate to appropriate section:</strong></p>
        <ul>
        <li><strong>Stakeholders:</strong> Go to the list of stakeholder groups.</li>

        <li><strong>Change impacts:</strong> Go to the list of change impacts.</li>

        <li><strong>Communications:</strong> Go to the communications calendar view.</li>
        </ul>
        <br>
        <p><strong>Add a new entry:</strong></p>
        <br>
        <p><strong>Stakeholders:</strong></p>
        <ul>
        <li>Click on the “Actions” button in the list of stakeholder groups.</li>

        <li>Fill in details such as the name of the group, description, and other stakeholder information.</li>
        <ul>
        <p><strong>Change impacts:</strong></p>
        <ul>
        <li>Click on the “Actions” button in the list of change impacts.</li>

        <li>Provide a description of the change, its potential impact, affected areas/groups, and risk.</li>
        </ul>
        <p><strong>Communications:</strong></p>
        <ul>
        <li>Click on the “Actions” button on the calendar view.</li>

        <li>Outline the communication content, target audience, delivery method, and schedule.</li>
        </ul>
        <p><strong>Save the entry:</strong></p>
        <ul>
        <li>After entering the required information, click the “Save” or “Publish” button to add an entry. The new stakeholder group, change impact, or communication will now be part of your project’s data.</li>
        </ul>
        <p><strong>Review and confirm:</strong></p>
        <ul>
        <li>Once saved, review added entry to ensure details are correct. It will be listed in the respective section’s overview page.</li>
        </ul>
        <br>
        <p><strong>Additional tips:</strong></p>

        <p><strong>Consistency:</strong> Follow any naming conventions or data standards your organization uses to maintain entry consistency.</p>

        <p><strong>Detail:</strong> Detailed entries are easier to manage/track over time.<p>

        <p><strong>Permissions:</strong> Ensure you have the necessary permissions to add data. If you encounter issues, contact your administrator for assistance.<p>`,
      },
      {
        question: `Why do I have to upload stakeholder groups first?`,
        answer: `<p>Uploading stakeholder groups first is crucial. These groups form the central node that connects all other data within Reinvention Navigator. Here’s why doing so is essential:</p>
        <br>
        <p><strong>Central data node:</strong> Stakeholder groups are the backbone of the platform—connecting all other data types such as change impacts and communications. This ensures a comprehensive view of how changes affect different groups.<p>
        <br>
        <p><strong>Structured data flow:</strong> Enforcing a sequential process ensures streamlined and structured data entry. Starting with stakeholder analysis data, users follow a logical progression that prevents incomplete/inconsistent data entry.<p/>
        <br>
        <p><strong>Preventing data dead ends:</strong> Entering stakeholder groups first prevents data-entry-process dead ends. Without this data first, subsequent entries, like change impacts and communications, can't be linked or validated. This leads to data gaps and inefficiencies.<p>`,
      },
      {
        question: `Can I upload data to a program?`,
        answer: `<p>You can't upload data directly to a program. Data entry starts at the project level. This ensures detailed and specific data is collected first. Only then is it aggregated/analyzed at higher program and enterprise levels.</p>
        <br>
        <p><strong>Bottom-up approach:</strong></p>
        <br>
        <p><strong>Project level:</strong> Data is initially entered and managed within individual projects. This includes stakeholder groups, change impacts, and communications.</p>
        <br>
        <p><strong>Program and enterprise levels:</strong> Data from your projects is then aggregated to provide insights and summaries at program/enterprise levels. This ensures higher-level data is comprehensive and based on detailed project information.</p>
        <br>
        <p>This approach promotes data accuracy/consistency and better data management/oversight across the organization.</p>`,
      },
      {
        question: `How do I edit data large amounts of data in Reinvention Navigator?`,
        answer: `<p>You can edit large data sets in Reinvention Navigator via the manage data feature:</p>
        <br>
        <p><strong>Export data:</strong> Use the “Manage data” feature located in the top navigation. to download the data you need to edit. This will  generate an XLSM file containing the existing data records.</p>
        <br>
        <p><strong>Edit data:</strong> Open the XLSM file, make the necessary changes to your data, and save the file.</p>
        <br>
        <p><strong>Upload data:</strong> Use the “Manage data” feature to re-upload the edited XLSM file back into Reinvention Navigator. Follow the specified format and validation steps to avoid errors.</p>
        <br>
        <p><strong>Validate data:</strong> Locate and cross-check that your edited data appears correctly in Reinvention Navigator. Refine if necessary.</p>`,
      },
      {
        question: `How do I edit specific data entries manually?`,
        answer: `<p>You can manually edit specific data entries in Reinvention Navigator via the detail pages. </p>
        <br>
        <p><strong>Navigate to detail pages:</strong> Locate the general type of data you want to edit. Navigate to either the stakeholder edit, change impacts edit or communications edit pages. </p>
        <br>
        <p><strong>Edit single entries/fields:</strong> Make the necessary changes directly in the detail page fields. Save edits.</p>
        <br>
        <p><strong>Validate data:</strong> Locate and cross-check that your edited data appears correctly in Reinvention Navigator. Refine if necessary.</p>`,
      },
      {
        question: `I added a new project, stakeholder, change impact, or communication by accident and want to delete it. How does it work?`,
        answer: `<p><strong>Deleting an accidental add</strong></p>
        <br>
      <p>If you accidentally added a new project, stakeholder, change impact, or communication, you can delete it by following these steps:</p>
      <br>
      <p><strong>Navigate to the relevant section:</strong></p>
      <br>
      <p><strong>Projects:</strong> Go to the project list.</p>
      <br>
      <p><strong>Stakeholders:</strong> Go to the list of stakeholder groups.</p>
      <br>
      <p><strong>Change impacts:</strong> Go to the list of change impacts.</p>
      <br>
      <p><strong>Communications:</strong> Go to the communications calendar.</p>
      <br>
      <p><strong>Locate the entry:</strong></p>
      <ul>
      <li>Find the specific entry you want to delete. Use search or filter options if needed.</li>
      </ul>
      <br>
      <p><strong>Select the entry:</strong></p>
      <ul>
      <li>Click on the entry to open its detail page or select the checkbox next to it in the list.</li>
      </ul>
      <br>
      <p><strong>Delete the entry:</strong></p>
      <ul>
      <li>Click the delete button.</li>

      <li>Follow the instructions onscreen.</li>

      <li>You should see a success notification verifying deletion.</li>
      </ul>
      <br>
      <p>By following these steps, you can efficiently remove accidental entries and maintain accurate data in Reinvention Navigator.</p>
      <br>
      <p><strong>Deleting a stakeholder group with a single association</strong></p>
      <p>When deleting a stakeholder group that is the only group associated with specific change impacts or communications, deleting that group deletes those change impacts and communications, too.</p>

      <p>To prevent accidentally doing that, Reinvention Navigator will ask if you want to reassign those elements to another group and guide you through that process. </p>

      <p>Still wish to delete? It will warn you about deleting data associated with that group and confirm you still want to delete.</p>

      <p>NOTE: You will only be able to delete stakeholder groups if your role provides you access rights and permissions to do so.</p>`,
      },
      {
        question: `How is it determined who can see the data I add?`,
        answer: `<p>The visibility of the data you add in Reinvention Navigator is determined by the role and permissions assigned to each user. In a variety of ways, the platform insures only those with rights to see certain data can view it:</p>
        <br>
        <p><strong>Role-based access:</strong> Your data is visible to those with the appropriate roles and permissions within the organization, program, or project.</p>
        <br>
        <p><strong>Security:</strong> The platform ensures that only authorized users can view or edit specific data—maintaining data security and accuracy.</p>
        <br>
        <p><strong>Custom access:</strong> If necessary, custom permissions can be granted to specific users to access particular data sets.</p>`,
      },
      {
        question: `Is my data safe in Reinvention Navigator?`,
        answer: `<p>Yes. Reinvention Navigator employs layers of security measures. Some key data security protocols are:</p>
        <br>
        <p><strong>Data encryption:</strong></p>
        <br>
        <p><strong>In transit:</strong> Data is encrypted during transmission using TLS 1.2 or higher to protect from interception.</p>
        <br>
        <p><strong>At rest:</strong> Data in the system is encrypted to prevent unauthorized access, even if physical storage is compromised.</p>
        <br>
        <br>
        <p><strong>Access controls:</strong></p>
        <br>
        <p><strong>Role-based access control (RBAC):</strong> Data access is restricted by roles and permissions, ensuring only authorized users view or manage specific data.</p>
        <br>
        <p><strong>Multi-factor authentication (MFA):</strong> MFA adds an extra layer of security, requiring users to verify their identity multiple ways.</p>
        <br>
        <br>
        <p><strong>Data backup and recovery:</strong></p>
        <br>
        <p><strong>Regular backups:</strong> Data is backed up regularly in case accidental deletion or system failure requires data restoration.</p>
        <br>
        <p><strong>Disaster recovery:</strong> Disaster recovery plans are in place to ensure data availability/integrity during an incident.</p>
        <br>
        <br>
        <p><strong>Monitoring and auditing:</strong></p>
        <br>
        <p><strong>Log monitoring:</strong> Security logs are monitored to detect malicious activity or security incidents.</p>
        <br>
        <p><strong>Audit trails:</strong> Audit trails are maintained to track data access and modifications, helping to catch unauthorized actions.</p>
        <br>
        <br>
        <p><strong>Compliance and standards:</strong></p>
        <br>
        <p><strong>Compliance:</strong> Industry standards and regulatory requirements are adhered to to ensure data protection and privacy.</p>
        <br>
        <p><strong>Security reviews:</strong> Regular security assessments are conducted to find and mitigate any vulnerabilities.</p>
        <br>
        <br>
        <p><strong>Data handling policies:</strong></p>
        <br>
        <p><strong>Data minimization:</strong> The platform collects/processes the minimum data necessary for its functions.</p>
        <br>
        <p><strong>Data retention:</strong> Data retention policies ensure data is kept only as long as required and securely disposed of when not needed.</p>
        <br>
        Have specific security concerns or need more details? Contact your administrator or support team.</p>`,
      },
      {
        question: `What do I do if there is information in a change impact that is sensitive, and we don't want everyone to see it?`,
        answer: `<p>In the current Reinvention Navigator, there are no hidden notes fields or hide functionalities. You can’t hide a single change impact from specific users if the users have project or program access. Our recommendation is <strong>do not include sensitive information</strong> in your projects or programs. Or you should <strong>carefully consider who has access</strong> to a given project or program that contains sensitive information.</p>`,
      },
    ],
  },
  {
    title: 'Technical issues',
    description: 'Get quick answers to technical questions and troubleshooting issues.',
    cta: 'Go to category',
    icon: 'material-symbols:bug-report-outline',
    faqData: [
      {
        question: `I cannot see any program or project data.`,
        answer: `<p><strong>Refresh and re-login:</strong> Sometimes, refreshing the page or logging out and back in can resolve visibility issues.</p>
        <br>
        <p><strong>Check permissions:</strong> Ensure that you have the appropriate permissions to view program or project data. Contact your administrator to verify your access rights.</p>`,
      },
      {
        question: `I cannot add single stakeholder groups, change impacts, and/or communications. What can I do?`,
        answer: `<p><strong>Check permissions:</strong> Ensure you have the necessary permissions to add data. If not, contact your administrator to get the required access.</p>
        <br>
        <p><strong>Use the correct section:</strong> Make sure you are in the correct section for adding data:</p>
        <br>
        <p><strong>Stakeholder groups:</strong> Use the “Actions” button in the list of stakeholder groups.</p>
        <br>
        <p><strong>Change impacts:</strong> Use the “Actions” button in the list of change impacts.</p>
        <br>
        <p><strong>Communications:</strong> Use the “Actions” button in the calendar view.</p>
        <br>
        <p><strong>System status:</strong> Check if there are any ongoing system issues or maintenance activities that might be affecting these functionalities.</p>`,
      },
      {
        question: `When I upload or download data, it doesn't work. What do I do?`,
        answer: ` <p><strong>Template format:</strong> Ensure you are using the correct template format for bulk uploads. Download the latest template from the platform.</p>
        <br>
        <p><strong>Enable macros:</strong> Make sure macros are enabled if the template requires it for validation.</p>
        <br>
        <p><strong>Data validation:</strong> Validate your data before uploading to ensure there are no errors. Correct any issues highlighted during validation.</p>
        <br>
        <p><strong>Contact support:</strong> If the issue persists, contact customer support for assistance at: <a href="${mailtoLink}">customer.navigators@accenture.com</a></p>`,
      },
      {
        question: `I have found a bug. How can I report it?`,
        answer: `<p><strong>Document the bug:</strong> Take screenshots and note down the steps needed to reproduce the bug.</p>
        <br>
        <p><strong>Contact support:</strong> Report the bug to customer support through the platform’s help section or customer support at: <a href="${mailtoLink}">customer.navigators@accenture.com</a>. Provide as much detail as possible to help them diagnose and fix the issue.</p>`,
      },
      {
        question: `I have reoccurring technical issues and want to talk to customer support.`,
        answer: `<p><strong>Contact support:</strong> Reach out to customer support through the platform’s help section or customer support at: <a href="${mailtoLink}">customer.navigators@accenture.com</a>.</p>
      <br>
        <p><strong>Provide details:</strong> Provide detailed information about the issues you are experiencing, including screenshots, error messages, and steps to reproduce the problems.</p>
        <br>
        <p><strong>Follow up:</strong> Keep track of your support ticket. Follow up if necessary to ensure your issues are resolved promptly.</p>`,
      },
    ],
  },
];
