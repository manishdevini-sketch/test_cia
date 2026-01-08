-- This file contains SQL statements that will be executed after the build script.


IF NOT EXISTS(SELECT 1 FROM MasterList) 
BEGIN
	SET IDENTITY_INSERT [dbo].[MasterList] ON 
	INSERT [dbo].[MasterList] ([MasterListUId],[MasterListId], [Name], [Description]) VALUES (N'A78B87A9-965B-4E2D-93A9-CBBC07FA89BE',1,N'Channel', N'Available channels')
	INSERT [dbo].[MasterList] ([MasterListUId],[MasterListId], [Name], [Description]) VALUES (N'79B85A3F-5221-4059-9D97-CFFD96063AF2',2,N'ContentType', N'Available content types')
	INSERT [dbo].[MasterList] ([MasterListUId],[MasterListId], [Name], [Description]) VALUES (N'8BF05D61-065B-40BE-B935-64361C629892',3,N'Roles', N'Available roles')
	SET IDENTITY_INSERT [dbo].[MasterList] OFF
END;

IF NOT EXISTS(SELECT 1 FROM MasterListItem) 
BEGIN
	-- content types
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'1:1 Meeting', N'Conetent type is 1:1 meeting')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Townhall', N'Conetent type is Townhall')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Small Group Meeting', N'Conetent type is Small Group Meeting')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Other', N'Content type is Other')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Presentation', N'Content type is Presentation')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'FAQs / Job Aid', N'Content type is  FAQs / Job Aid')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Announcement', N'Content type is Announcement')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Video', N'Content type is Video')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Newsletter', N'Content type is Newsletter')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Article', N'Content type is Article')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'79B85A3F-5221-4059-9D97-CFFD96063AF2', N'Audio', N'Content type is Audio')
	
	-- channel types
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'A78B87A9-965B-4E2D-93A9-CBBC07FA89BE', N'Email', N'Channel type is email')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'A78B87A9-965B-4E2D-93A9-CBBC07FA89BE', N'Virtual Event', N'Channel type is Virtual Event')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'A78B87A9-965B-4E2D-93A9-CBBC07FA89BE', N'In-person Event', N'Channel type is In-person Event')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'A78B87A9-965B-4E2D-93A9-CBBC07FA89BE', N'Site Upload / Posting', N'Channel type is Site Upload / Posting')

	
	--Roles
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Enterprise Admin', N'This is Enterprise Admin Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Enterprise Editor', N'This is Enterprise Editor Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Enterprise Viewer', N'This is Enterprise Viewer Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Developer', N'This is Developer Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Program Viewer', N'This is Program Viewer Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Project Viewer', N'This is Project Viewer Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Program Editor', N'This is Program Editor Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Project Editor', N'This is Project Editor Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Organization Viewer', N'This is Organization Viewer Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Organization Editor', N'This is Organization Editor Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Organization MultiOrg Editor', N'This is Organization MultiOrg Editor Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Organization Assigner and Editor', N'This is Organization Assigner and Editor Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Default', N'This is Default Access')
	INSERT [dbo].[MasterListItem] ( [MasterListUId], [Name], [Description]) VALUES ( N'8BF05D61-065B-40BE-B935-64361C629892', N'Super Admin', N'This is Super Admin Access')




END;

IF NOT EXISTS(SELECT 1 FROM Template) 
BEGIN
	INSERT [dbo].[Template] ([TemplateName]) VALUES (N'Communications')
	INSERT [dbo].[Template] ([TemplateName]) VALUES (N'StakeholderGroup')
	INSERT [dbo].[Template] ([TemplateName]) VALUES (N'EmployeeInformation')
	INSERT [dbo].[Template] ([TemplateName]) VALUES (N'OrganizationsBusinessAreas')
	INSERT [dbo].[Template] ([TemplateName]) VALUES (N'Locations')
	INSERT [dbo].[Template] ([TemplateName]) VALUES (N'AccessManagement')
	INSERT [dbo].[Template] ([TemplateName]) VALUES (N'ChangeImpact')
END;

IF NOT EXISTS(SELECT 1 FROM CommunicationRecommendationRibbon) 
BEGIN
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Active stakeholder engagement', N'Ensure stakeholders actively contribute to shaping the change interventions through dedicated forums, feedback, or internal social media channels.', N'To foster a collaborative environment for change and get buy-in.', N'https://kxdocuments.accenture.com/contribution/58b08c60-2304-483e-9c66-347dc305ee45')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Adoption tools', N'Consider leveraging tools like Cognician or digital adoption platforms to improve adoption.', N'To enhance the effectiveness of change management activities.', N'https://kxdocuments.accenture.com/contribution/194c43f8-f3eb-4c95-89d9-c91bf05a5cb4')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Advisory panel', N'Establish advisory panels consisting of subject matter experts who can provide guidance and expertise in critical process areas.', N'To ensure informed decision-making.', N'https://kxdocuments.accenture.com/contribution/ef951f5b-aecc-498f-b511-827e66711368')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Change Champion Network', N'Ensure influencers who perceive the change positively are involved as advocates or participate in the change network.', N'To drive awareness, support, and adoption of the change.', N'https://kxdocuments.accenture.com/contribution/6a14e4df-49db-4903-a357-31127fe7921a')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Awareness campaign', N'Cascade communications to inform stakeholders about the value and benefits of the transformation.', N'To foster a positive environment for change management activities.', N'https://kxdocuments.accenture.com/Contribution/b305e108-c231-4ad4-993d-63fa1a6faa6f')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Back-up planning', N'Plan for backups during transformation to minimize the risk of interruption to critical processes.', N'To mitigate unforeseen challenges and minimize disruptions.', N'https://ts.accenture.com/sites/ChangePlatformContentDevelopment/Shared%20Documents/General/3.%20Communications%20and%20Engagement%20Approach/Contingeny%20Planning%20Sample')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Capstone Celebration Experience', N'Leverage Capstone Celebration Experience to spotlight success stories.', N'To boost morale and reflect on learnings throughout the transformation journey to help sustain the change.', N'https://kxdocuments.accenture.com/Contribution/79fe83e8-94ca-4ef4-a0a6-414d46c354b8')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Case for change workshop', N'Organize in-person or virtual workshops to engage stakeholders around a uniform transformation narrative.', N'To foster alignment and commitment.', N'https://kxdocuments.accenture.com/contribution/6ccd89f7-27fb-4830-852f-3d9a83f729fa')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Change community', N'Create a community for the stakeholders to share updates and experiences through tools like MS Teams or Viva Engage.', N'To have a collaborative platform for open communication and knowledge exchange.', N'https://kxdocuments.accenture.com/contribution/93fe4ca9-744e-4eac-8e21-6ebede72d2f7')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Communication Ambassadors', N'Appoint communication ambassadors to act as liaisons between project teams and employees.', N'To enable the dissemination of key messages and have a culture of open communication.', N'https://in.accenture.com/socialambassador/')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Connected Leadership Experience', N'Leverage the Connected Leadership Experience to help build agile and collaborative decision-making.', N'To enable a shift in leadership approach to be more agile, customer-centric, and collaborative.', N'https://kxdocuments.accenture.com/contribution/5b0b80b2-dc58-41ec-93e8-e4096d0e8713')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Contingency planning', N'Involve stakeholders in contingency planning for various change scenarios and provide them with a clear action plan.', N'To collaboratively address potential challenges, enhance preparedness, and reduce the impact of disruptions.', N'https://kxdocuments.accenture.com/contribution/8db42a57-a5c8-425d-8051-97cd3f5e9574')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Crisis communication', N'Develop a crisis management plan that outlines the steps to be taken in the event of a major setback. Clearly define roles and responsibilities for communication.', N'To minimize response time and enhance coordination during a crisis which instills confidence among stakeholders.', N'https://kxdocuments.accenture.com/contribution/b305e108-c231-4ad4-993d-63fa1a6faa6f')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Day-in-the-life', N'Socialize functional day-in-the-life infographics based on persona journeys to illustrate future processes.', N'To simplify complex information and align stakeholders on the envisioned change.', N'https://kxdocuments.accenture.com/contribution/6efb90ee-51ff-4fca-9a26-c0aad4942fc0')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Dedicated change forums', N'Establish forums to equip stakeholders for the change such as a dedicated program site, and Viva Engage community.', N'To centralize resources and discussions to create a supportive community promoting shared learning.', N'https://kxdocuments.accenture.com/Contribution/b305e108-c231-4ad4-993d-63fa1a6faa6f')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Demo sessions', N'Bring the new technology closer to the employees through dedicated demo sessions.', N'To provide a firsthand look and boost confidence with a user-friendly approach.', N'https://kxdocuments.accenture.com/contribution/6f675b83-f005-4697-920c-def6970a8535')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Digital Adoption Platforms', N'Leverage digital adoption platforms (DAPs) such as Walkme, Whatfix, and Maverick to improve adoption.', N'To streamline the learning process for users to navigate and utilize new technologies.', N'https://kxdocuments.accenture.com/contribution/3b9947a6-880a-47ba-9bcd-4c736fff6318')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Engagement campaign', N'Create engagement around the change with social media or gamified campaigns.', N'To generate excitement and involvement in change, leading to improved participation.', N'https://kxdocuments.accenture.com/Contribution/b305e108-c231-4ad4-993d-63fa1a6faa6f')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Feedback gathering', N'Gather real-time feedback to gauge employee sentiments and make timely adjustments.', N'To continuously monitor employee sentiments, providing insights for timely adjustment.', N'https://kxdocuments.accenture.com/contribution/43bd48b5-397b-40ed-b213-7e7da3150bde')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Feedback sharing', N'Facilitate feedback-sharing mechanisms such as surveys or pulse checks throughout the transformation.', N'To have continuous checks into stakeholders'' concerns for evolving the change efforts.', N'https://in.accenture.com/digitalworker/when-to-use-what/')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Focus group', N'Organize small, representative groups to gather in-depth feedback and insights from stakeholders.', N'To gather stakeholder expectations for informed decision-making.', N'https://kxdocuments.accenture.com/contribution/684a852d-9091-48b2-81d9-9541bc14a54d')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Future experience visual', N'Based on persona journeys or roles, create materials outlining what the future experience will be like.', N'To envision changes for the personas to lay the groundwork for more seamless and successful implementation.', N'https://kxdocuments.accenture.com/contribution/1d5f4b56-edd1-425a-bc30-2de5b63ac780')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Future technology roadmap', N'Share a roadmap outlining planned enhancements and future developments related to the technology.', N'To showcase the trajectory of advancements for the stakeholders to see long-term benefits.', N'https://form.accenture.com/use/method/roadmap')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Gamified experience', N'Consider blending the enablement approach with gamified experiences (e.g. 10-20-30 day challenges).', N'To reinforce changed behaviors through a dynamic experience that enhances motivation for participation.', N'https://kxdocuments.accenture.com/contribution/584d28ef-f422-4379-8077-a9c314acb833')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Hackathon', N'Organize innovation events where employees can propose creative solutions related to the technology change.', N'To tap into diverse perspectives for problem-solving and instill a sense of ownership.', N'https://kxdocuments.accenture.com/contribution/9a435ae0-8db6-4cf6-a53a-08e11a35f4b0')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Helpline', N'Provide general support mechanisms such as a helpline and ensure the support staff is trained on the changes.', N'To have a reliable support system to address concerns and queries promptly.', N'https://kxdocuments.accenture.com/contribution/16c93b99-affc-47f7-b02d-135a61328af9')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Impact risk monitoring', N'Monitor change risk levels continuously, perform adequate testing, and create a risk mitigation plan.', N'To minimize risk impact and have a controlled implementation for the resilience of the change initiative.', N'Page 119: https://kxdocuments.accenture.com/Contribution/639e0da9-6577-4a9a-b17e-e2b88faabb78 ')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'In-person event', N'Consider organizing an in-person event to enhance engagement.', N'To have a direct and stronger connection with the attendees for an impactful change messaging.', N'https://kxdocuments.accenture.com/contribution/ca0545ac-91d1-4722-b621-a8ac22e0649a')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Internal communication channels', N'Leverage communication channels like Intranet or internal social media to inform stakeholders about program updates and key milestones.', N'To have a multi-channel approach that not only enhances accessibility and visibility but also drives adoption.', N'https://kxdocuments.accenture.com/Contribution/b305e108-c231-4ad4-993d-63fa1a6faa6f')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Job aid', N'Provide job aids, quick reference guides, or FAQs to equip end-users with essential information.', N'To provide easily synthesizable information to accelerate the learning curve, empowering users to grasp essential concepts quickly.', N'https://kxdocuments.accenture.com/contribution/de08c82a-ff55-4dca-874c-9205948c9eea')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Key leadership updates', N'Ensure sponsors and leaders are well informed on the change milestones, risks, achievements, and success stories.', N'To maintain transparency, alignment among leaders, and shared understanding for them to champion the change.', N'https://collections.accenture.com/collections/373f8ec7-93c0-ea11-b11b-0a0b3d281f9d')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Leadership alignment', N'Consider leveraging InsightScan sessions to align leaders and strengthen their commitment.', N'To assess leadership on psychological safety and motivational drivers enabling leadership alignment and assessment.', N'https://oneasset.accenture.com/explore/asset-details/OGNlODc2YTktNzZjZC00YzdjLWI2OGUtMGVkNDlhMWE2NDZm/NzM2YjdiN2MtZmUyNS00NTA2LWEyOWMtYzRhMDYxNzc2MzU0')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Leadership campaign', N'Encourage leaders to demonstrate how they use new technology through internal social media.', N'To showcase leaders as the champions of change, reinforce the importance of change, and encourage adoption.', N'https://kxdocuments.accenture.com/contribution/97d832d5-b9f4-4c59-8aa1-37bdf889cb54')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Leadership messaging', N'Promote leadership messages or videos about the value and benefits of the change.', N'To leverage leadership''s influence to convey the significance of change and strengthen stakeholder buy-in.', N'https://kxdocuments.accenture.com/contribution/b305e108-c231-4ad4-993d-63fa1a6faa6f')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Learning Map Experience', N'Conduct a Learning Map Experience to mobilize stakeholders, build a clear understanding, and advocate for change.', N'To align stakeholders on the story to be told and focus on desired business outcomes.', N'https://kxdocuments.accenture.com/contribution/0d513a22-bce6-4022-b078-83bde3dad068')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Lessons learned', N'Conduct lessons learned workshops with key stakeholders to adjust change strategies as needed.', N'To have a reflective platform to optimize decision-making, mitigate risks, and have a culture of continuous improvement.', N'https://kxdocuments.accenture.com/contribution/0afbfca9-1266-4ad6-ab0c-b1d1a031bcfa')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Newsletter', N'Send change highlights in a quarterly/monthly newsletter.', N'To have consistent and concise communication to keep the stakeholders informed.', N'https://kxdocuments.accenture.com/contribution/328d3013-bc2e-4907-add6-2d89145cea14')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Office hours', N'Conduct office hours or SME sessions for the impacted audiences to enable live Q&A.', N'To have a platform for immediate clarification of concerns on a broader scale.', N'https://kxdocuments.accenture.com/contribution/8b900c3d-c0ae-4666-a20a-fe64c0f16402')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Peer-to-peer sharing', N'Encourage employees to share their experiences and best practices with colleagues.', N'To have a collaborative environment leveraging the collective expertise in the organization which can accelerate the adoption.', N'https://kxdocuments.accenture.com/contribution/cb24042c-f642-4977-abb2-82bf0526558c')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Process map', N'Use tools like flowcharts or process maps to illustrate the impact of the change on workflows.', N'To have a clear structured view of the overall process flow enabling effective impact discussions.', N'https://in.accenture.com/humanresources/tsc/end-to-end-process-map/')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Process mapping workshop', N'Engage stakeholders in workshops to visually map out current and future state processes.', N'To have the visual clarity that promotes cohesive understanding, reducing ambiguity.', N'https://mylearning.accenture.com/mylearningui/learner/coursedetail/2059884')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Process walkthrough', N'Offer visual and engaging tutorials to demonstrate how to perform new process steps.', N'To enhance retention, reduce the learning curve, and ensure a more efficient and user-friendly adaptation to the updated process.', N'https://kxdocuments.accenture.com/contribution/ca3574d4-5b72-44ea-9445-b1c4ad6e1d9d')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Progress review', N'Schedule regular reviews of the program''s progress, milestone achievements, resource allocation, and adherence to timelines.', N'To identify potential challenges and deviations and have corrective measures in place.', N'https://kxdocuments.accenture.com/contribution/5eaa1e7c-da05-487b-833a-6be91c1389cb')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Recognition program', N'Implement recognition programs to acknowledge and celebrate employees'' contributions to the change.', N'To improve employee engagement and have a culture of appreciation', N'https://methodology.accenture.com/core_change_enable/Home/RenderHtmlPage?url=/meth.change_enable/workproducts/Incentives%20and%20Recognition%20Program%20Approach_25D1ADD3.html')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Regular leadership connects', N'Consult leaders on change messaging and invite them to participate in regular meetings.', N'To encourage proactive involvement of leadership and have communication coherence.', N'https://kxdocuments.accenture.com/Contribution/7f492949-f2b8-4ff9-a9d0-5a255242d2d0')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Risk mitigation workshop', N'Engage key stakeholders in brainstorming and developing change risk mitigation strategies during dedicated workshops.', N'To anticipate and address potential hurdles effectively, to improve overall change resilience.', N'https://form.accenture.com/use/method/risk-wargaming')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Roadshow', N'Consider organizing a roadshow to ensure the value and benefits of the change are understood.', N'To ensure a widespread awareness of the change by bringing the message directly to different teams and departments.', N'https://collections.accenture.com/collections/3d1819b2-10a3-ed11-b144-0a0b3d281f9d')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Simulation', N'Provide hands-on experience of the new process through simulation exercises.', N'To have an immersive approach with real-life scenarios in a risk-free environment to accelerate the learning curve.', N'https://kxdocuments.accenture.com/contribution/86798ff7-fa02-415e-a1f2-1983c97c3b8f')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Stakeholders shaping interventions', N'Ensure stakeholders are shaping the program vision and change interventions by engaging in dedicated workshops and regular sessions.', N'To harness a sense of ownership and commitment among the key stakeholders.', N'https://kxdocuments.accenture.com/contribution/0bacc2b0-01bb-4b3a-9e28-029d2cd42fa1')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Storytelling', N'Use storytelling techniques to connect emotionally with employees and inspire commitment to the change initiative.', N'To make the messaging human-centric.', N'https://in.accenture.com/accenture/stories/storytelling-tools/')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Support mechanisms', N'Ensure dedicated support mechanisms are available to the stakeholders and the support staff is trained on the changes and their impacts.', N'To create a safety net for the end-users navigating change to minimize disruptions and expedite issue resolution.', N'https://form.accenture.com/use/method/manage-go-live')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Technology tips and tricks', N'Create quick reference guides or tips and tricks documentation on the new technology.', N'To easily optimize navigating the new technology fostering a positive user experience.', N'https://kxdocuments.accenture.com/contribution/ee31d11e-c10d-4d5e-bc4f-a39f83c95bda')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Testing', N'Conduct pilot or User Acceptance Testing (UAT) sessions with key stakeholders to validate that the technology meets their requirements and expectations.', N'To involve key stakeholders in testing, ensuring a thorough validation process that identifies potential issues early and allows for refinements.', N'https://kxdocuments.accenture.com/contribution/d5db04af-eaf3-487e-95a2-2fe75d00624e')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Toolkits', N'Equip transformation leaders for the change by providing message guides and toolkits.', N'To empower leaders with the necessary resources to effectively communicate and guide their teams through the change.', N'https://kxdocuments.accenture.com/contribution/0415d10e-6bce-4caf-9077-c34974ce3f2a')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Townhall', N'Leverage existing town halls or functional meetings to discuss the change.', N'To ensure a broader reach, consistent messaging, and create a unified understanding of the change.', N'https://kxdocuments.accenture.com/contribution/0ee5ec58-2a0c-4d0b-a689-ede1f5b0e4fb')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Transformation Lab', N'Run Transformation Lab experiments to provide stakeholders with coached opportunities to learn by doing.', N'To experience shifts in mindsets and behaviors as participants have the opportunity to try new ways of working in the context of real work.', N'https://kxdocuments.accenture.com/contribution/f1485891-b7b4-4823-9c30-3f28899a9976')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Tutorial', N'Offer visual and engaging video tutorials to demonstrate how to use the new technology.', N'To simplify the learning process through a practical demonstration and foster adoption.', N'https://form.accenture.com/use/method/video-creation')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'Watercooler Dialogue Experience', N'Consider leveraging the Watercooler Dialogue Experience to align leaders through honest and safe conversations.', N'To allow leaders to freely discuss critical barriers that they foresee.', N'https://kxdocuments.accenture.com/contribution/229c1a4f-1392-446a-9858-a672a8c47ead')
INSERT [dbo].[CommunicationRecommendationRibbon] ([Title], [Description], [WhyUseIt], [Link]) VALUES (N'WIIFM messaging', N'Craft “what’s in it for me” communications to convey key messages to the impacted audiences.', N'To not only understand the significance of change but also make it personal and derive direct value for the end-user.', N'https://kxdocuments.accenture.com/Contribution/7f492949-f2b8-4ff9-a9d0-5a255242d2d0')
END;

-- updated as per US 37902
update CommunicationRecommendationRibbon
set Title='Active stakeholder engagement',
Description='Ensure stakeholders actively contribute to shaping the change interventions through dedicated forums, feedback, or internal social media channels.',
WhyUseIt='To foster a collaborative environment for change and get buy-in.',
ModifiedOn=GETDATE()
where Title='Active stakeholders engagement'




update CommunicationRecommendationRibbon
set 
Description='Consider leveraging tools like Cognician or digital adoption platforms to improve adoption.',
WhyUseIt='To enhance the effectiveness of change management activities.',
ModifiedOn=GETDATE()
where Title='Adoption tools'



update CommunicationRecommendationRibbon
set 
Description='Establish advisory panels consisting of subject matter experts who can provide guidance and expertise in critical process areas.',
WhyUseIt='To ensure informed decision-making.',
ModifiedOn=GETDATE()
where Title='Advisory panel'



update CommunicationRecommendationRibbon
set Title='Change Champion Network',
Description='Ensure influencers who perceive the change positively are involved as advocates or participate in the change network.',
WhyUseIt='To drive awareness, support, and adoption of the change.',
ModifiedOn=GETDATE()
where Title='Advocates / Change Network'



update CommunicationRecommendationRibbon
set 
Description='Cascade communications to inform stakeholders about the value and benefits of the transformation.',
WhyUseIt='To foster a positive environment for change management activities.',
ModifiedOn=GETDATE()
where Title='Awareness campaign'



update CommunicationRecommendationRibbon
set 
Description='Plan for backups during transformation to minimize the risk of interruption to critical processes.',
WhyUseIt='To mitigate unforeseen challenges and minimize disruptions.',
ModifiedOn=GETDATE()
where Title='Back-up planning'



update CommunicationRecommendationRibbon
set Title='Capstone Celebration Experience',
Description='Leverage Capstone Celebration Experience to spotlight success stories.',
WhyUseIt='To boost morale and reflect on learnings throughout the transformation journey to help sustain the change.',
ModifiedOn=GETDATE()
where Title='Capstone Celebration'



update CommunicationRecommendationRibbon
set 
Description='Organize in-person or virtual workshops to engage stakeholders around a uniform transformation narrative.',
WhyUseIt='To foster alignment and commitment.',
ModifiedOn=GETDATE()
where Title='Case for change workshop'



update CommunicationRecommendationRibbon
set 
Description='Create a community for the stakeholders to share updates and experiences through tools like MS Teams or Viva Engage.',
WhyUseIt='To have a collaborative platform for open communication and knowledge exchange.',
ModifiedOn=GETDATE()
where Title='Change community'


update CommunicationRecommendationRibbon
set 
Description='Appoint communication ambassadors to act as liaisons between project teams and employees.',
WhyUseIt='To enable the dissemination of key messages and have a culture of open communication.',
ModifiedOn=GETDATE()
where Title='Communication Ambassadors'





update CommunicationRecommendationRibbon
set Title='Connected Leadership Experience',
Description='Leverage the Connected Leadership Experience to help build agile and collaborative decision-making.',
WhyUseIt='To enable a shift in leadership approach to be more agile, customer-centric, and collaborative.',
ModifiedOn=GETDATE()
where Title='Connected Leadership'



update CommunicationRecommendationRibbon
set 
Description='Involve stakeholders in contingency planning for various change scenarios and provide them with a clear action plan.',
WhyUseIt='To collaboratively address potential challenges, enhance preparedness, and reduce the impact of disruptions.',
ModifiedOn=GETDATE()
where Title='Contingency planning'



update CommunicationRecommendationRibbon
set 
Description='Develop a crisis management plan that outlines the steps to be taken in the event of a major setback. Clearly define roles and responsibilities for communication.',
WhyUseIt='To minimize response time and enhance coordination during a crisis which instills confidence among stakeholders.',
ModifiedOn=GETDATE()
where Title='Crisis communication'




update CommunicationRecommendationRibbon
set 
Description='Socialize functional day-in-the-life infographics based on persona journeys to illustrate future processes.',
WhyUseIt='To simplify complex information and align stakeholders on the envisioned change.',
ModifiedOn=GETDATE()
where Title='Day-in-the-life'



update CommunicationRecommendationRibbon
set 
Description='Establish forums to equip stakeholders for the change such as a dedicated program site, and Viva Engage community.',
WhyUseIt='To centralize resources and discussions to create a supportive community promoting shared learning.',
ModifiedOn=GETDATE()
where Title='Dedicated change forums'




update CommunicationRecommendationRibbon
set 
Description='Bring the new technology closer to the employees through dedicated demo sessions.',
WhyUseIt='To provide a firsthand look and boost confidence with a user-friendly approach.',
ModifiedOn=GETDATE()
where Title='Demo sessions'




update CommunicationRecommendationRibbon
set 
Description='Leverage digital adoption platforms (DAPs) such as Walkme, Whatfix, and Maverick to improve adoption.',
WhyUseIt='To streamline the learning process for users to navigate and utilize new technologies.',
ModifiedOn=GETDATE()
where Title='Digital Adoption Platforms'




update CommunicationRecommendationRibbon
set 
Description='Create engagement around the change with social media or gamified campaigns.',
WhyUseIt='To generate excitement and involvement in change, leading to improved participation.',
ModifiedOn=GETDATE()
where Title='Engagement campaign'



update CommunicationRecommendationRibbon
set 
Description='Gather real-time feedback to gauge employee sentiments and make timely adjustments.',
WhyUseIt='To continuously monitor employee sentiments, providing insights for timely adjustment.',
ModifiedOn=GETDATE()
where Title='Feedback gathering'



update CommunicationRecommendationRibbon
set 
Description='Facilitate feedback-sharing mechanisms such as surveys or pulse checks throughout the transformation.',
WhyUseIt='To have continuous checks into stakeholders'' concerns for evolving the change efforts.',
ModifiedOn=GETDATE()
where Title='Feedback sharing'


update CommunicationRecommendationRibbon
set 
Description='Organize small, representative groups to gather in-depth feedback and insights from stakeholders.',
WhyUseIt='To gather stakeholder expectations for informed decision-making.',
ModifiedOn=GETDATE()
where Title='Focus group'



update CommunicationRecommendationRibbon
set 
Description='Based on persona journeys or roles, create materials outlining what the future experience will be like.',
WhyUseIt='To envision changes for the personas to lay the groundwork for more seamless and successful implementation.',
ModifiedOn=GETDATE()
where Title='Future experience visual'



update CommunicationRecommendationRibbon
set 
Description='Share a roadmap outlining planned enhancements and future developments related to the technology.',
WhyUseIt='To showcase the trajectory of advancements for the stakeholders to see long-term benefits.',
ModifiedOn=GETDATE()
where Title='Future technology roadmap'




update CommunicationRecommendationRibbon
set 
Description='Consider blending the enablement approach with gamified experiences (e.g. 10-20-30 day challenges).',
WhyUseIt='To reinforce changed behaviors through a dynamic experience that enhances motivation for participation.',
ModifiedOn=GETDATE()
where Title='Gamified experience'




update CommunicationRecommendationRibbon
set 
Description='Organize innovation events where employees can propose creative solutions related to the technology change.',
WhyUseIt='To tap into diverse perspectives for problem-solving and instill a sense of ownership.',
ModifiedOn=GETDATE()
where Title='Hackathon'




update CommunicationRecommendationRibbon
set 
Description='Provide general support mechanisms such as a helpline and ensure the support staff is trained on the changes.',
WhyUseIt='To have a reliable support system to address concerns and queries promptly.',
ModifiedOn=GETDATE()
where Title='Helpline'




update CommunicationRecommendationRibbon
set 
Description='Monitor change risk levels continuously, perform adequate testing, and create a risk mitigation plan.',
WhyUseIt='To minimize risk impact and have a controlled implementation for the resilience of the change initiative.',
ModifiedOn=GETDATE()
where Title='Impact risk monitoring'




update CommunicationRecommendationRibbon
set 
Description='Consider organizing an in-person event to enhance engagement.',
WhyUseIt='To have a direct and stronger connection with the attendees for an impactful change messaging.',
ModifiedOn=GETDATE()
where Title='In-person event'




update CommunicationRecommendationRibbon
set 
Description='Leverage communication channels like Intranet or internal social media to inform stakeholders about program updates and key milestones.',
WhyUseIt='To have a multi-channel approach that not only enhances accessibility and visibility but also drives adoption.',
ModifiedOn=GETDATE()
where Title='Internal communication channels'





update CommunicationRecommendationRibbon
set 
Description='Provide job aids, quick reference guides, or FAQs to equip end-users with essential information.',
WhyUseIt='To provide easily synthesizable information to accelerate the learning curve, empowering users to grasp essential concepts quickly.',
ModifiedOn=GETDATE()
where Title='Job aid'




update CommunicationRecommendationRibbon
set 
Description='Ensure sponsors and leaders are well informed on the change milestones, risks, achievements, and success stories.',
WhyUseIt='To maintain transparency, alignment among leaders, and shared understanding for them to champion the change.',
ModifiedOn=GETDATE()
where Title='Key leadership updates'




update CommunicationRecommendationRibbon
set 
Description='Consider leveraging InsightScan sessions to align leaders and strengthen their commitment.',
WhyUseIt='To assess leadership on psychological safety and motivational drivers enabling leadership alignment and assessment.',
ModifiedOn=GETDATE()
where Title='Leadership alignment'





update CommunicationRecommendationRibbon
set 
Description='Encourage leaders to demonstrate how they use new technology through internal social media.',
WhyUseIt='To showcase leaders as the champions of change, reinforce the importance of change, and encourage adoption.',
ModifiedOn=GETDATE()
where Title='Leadership campaign'





update CommunicationRecommendationRibbon
set Title='Leadership messaging',
Description='Promote leadership messages or videos about the value and benefits of the change.',
WhyUseIt='To leverage leadership''s influence to convey the significance of change and strengthen stakeholder buy-in.',
ModifiedOn=GETDATE()
where Title='Leadership Messaging'




update CommunicationRecommendationRibbon
set Title='Learning Map Experience',
Description='Conduct a Learning Map Experience to mobilize stakeholders, build a clear understanding, and advocate for change.',
WhyUseIt='To align stakeholders on the story to be told and focus on desired business outcomes.',
ModifiedOn=GETDATE()
where Title='Learning Map'





update CommunicationRecommendationRibbon
set 
Description='Conduct lessons learned workshops with key stakeholders to adjust change strategies as needed.',
WhyUseIt='To have a reflective platform to optimize decision-making, mitigate risks, and have a culture of continuous improvement.',
ModifiedOn=GETDATE()
where Title='Lessons learned'




update CommunicationRecommendationRibbon
set 
Description='Send change highlights in a quarterly/monthly newsletter.',
WhyUseIt='To have consistent and concise communication to keep the stakeholders informed.',
ModifiedOn=GETDATE()
where Title='Newsletter'




update CommunicationRecommendationRibbon
set 
Description='Conduct office hours or SME sessions for the impacted audiences to enable live Q&A.',
WhyUseIt='To have a platform for immediate clarification of concerns on a broader scale.',
ModifiedOn=GETDATE()
where Title='Office hours'




update CommunicationRecommendationRibbon
set 
Description='Encourage employees to share their experiences and best practices with colleagues.',
WhyUseIt='To have a collaborative environment leveraging the collective expertise in the organization which can accelerate the adoption.',
ModifiedOn=GETDATE()
where Title='Peer-to-peer sharing'




update CommunicationRecommendationRibbon
set 
Description='Use tools like flowcharts or process maps to illustrate the impact of the change on workflows.',
WhyUseIt='To have a clear structured view of the overall process flow enabling effective impact discussions.',
ModifiedOn=GETDATE()
where Title='Process map'



update CommunicationRecommendationRibbon
set 
Description='Engage stakeholders in workshops to visually map out current and future state processes.',
WhyUseIt='To have the visual clarity that promotes cohesive understanding, reducing ambiguity.',
ModifiedOn=GETDATE()
where Title='Process mapping workshop'



update CommunicationRecommendationRibbon
set 
Description='Offer visual and engaging tutorials to demonstrate how to perform new process steps.',
WhyUseIt='To enhance retention, reduce the learning curve, and ensure a more efficient and user-friendly adaptation to the updated process.',
ModifiedOn=GETDATE()
where Title='Process walkthrough'



update CommunicationRecommendationRibbon
set 
Description='Schedule regular reviews of the program''s progress, milestone achievements, resource allocation, and adherence to timelines.',
WhyUseIt='To identify potential challenges and deviations and have corrective measures in place.',
ModifiedOn=GETDATE()
where Title='Progress review'




update CommunicationRecommendationRibbon
set 
Description='Implement recognition programs to acknowledge and celebrate employees'' contributions to the change.',
WhyUseIt='To improve employee engagement and have a culture of appreciation.',
ModifiedOn=GETDATE()
where Title='Recognition program'





update CommunicationRecommendationRibbon
set 
Description='Consult leaders on change messaging and invite them to participate in regular meetings.',
WhyUseIt='To encourage proactive involvement of leadership and have communication coherence.',
ModifiedOn=GETDATE()
where Title='Regular leadership connects'



update CommunicationRecommendationRibbon
set 
Description='Engage key stakeholders in brainstorming and developing change risk mitigation strategies during dedicated workshops.',
WhyUseIt='To anticipate and address potential hurdles effectively, to improve overall change resilience.',
ModifiedOn=GETDATE()
where Title='Risk mitigation workshop'



update CommunicationRecommendationRibbon
set 
Description='Consider organizing a roadshow to ensure the value and benefits of the change are understood.',
WhyUseIt='To ensure a widespread awareness of the change by bringing the message directly to different teams and departments.',
ModifiedOn=GETDATE()
where Title='Roadshow'



update CommunicationRecommendationRibbon
set 
Description='Provide hands-on experience of the new process through simulation exercises.',
WhyUseIt='To have an immersive approach with real-life scenarios in a risk-free environment to accelerate the learning curve.',
ModifiedOn=GETDATE()
where Title='Simulation'




update CommunicationRecommendationRibbon
set 
Description='Ensure stakeholders are shaping the program vision and change interventions by engaging in dedicated workshops and regular sessions.',
WhyUseIt='To harness a sense of ownership and commitment among the key stakeholders.',
ModifiedOn=GETDATE()
where Title='Stakeholders shaping interventions'




update CommunicationRecommendationRibbon
set 
Description='Use storytelling techniques to connect emotionally with employees and inspire commitment to the change initiative.',
WhyUseIt='To make the messaging human-centric.',
ModifiedOn=GETDATE()
where Title='Storytelling'




update CommunicationRecommendationRibbon
set 
Description='Ensure dedicated support mechanisms are available to the stakeholders and the support staff is trained on the changes and their impacts.',
WhyUseIt='To create a safety net for the end-users navigating change to minimize disruptions and expedite issue resolution.',
ModifiedOn=GETDATE()
where Title='Support mechanisms'




update CommunicationRecommendationRibbon
set 
Description='Create quick reference guides or tips and tricks documentation on the new technology.',
WhyUseIt='To easily optimize navigating the new technology fostering a positive user experience.',
ModifiedOn=GETDATE()
where Title='Technology tips and tricks'




update CommunicationRecommendationRibbon
set 
Description='Conduct pilot or User Acceptance Testing (UAT) sessions with key stakeholders to validate that the technology meets their requirements and expectations.',
WhyUseIt='To involve key stakeholders in testing, ensuring a thorough validation process that identifies potential issues early and allows for refinements.',
ModifiedOn=GETDATE()
where Title='Testing'



update CommunicationRecommendationRibbon
set 
Description='Equip transformation leaders for the change by providing message guides and toolkits.',
WhyUseIt='To empower leaders with the necessary resources to effectively communicate and guide their teams through the change.',
ModifiedOn=GETDATE()
where Title='Toolkits'




update CommunicationRecommendationRibbon
set 
Description='Leverage existing town halls or functional meetings to discuss the change.',
WhyUseIt='To ensure a broader reach, consistent messaging, and create a unified understanding of the change.',
ModifiedOn=GETDATE()
where Title='Townhall'




update CommunicationRecommendationRibbon
set 
Description='Run Transformation Lab experiments to provide stakeholders with coached opportunities to learn by doing.',
WhyUseIt='To experience shifts in mindsets and behaviors as participants have the opportunity to try new ways of working in the context of real work.',
ModifiedOn=GETDATE()
where Title='Transformation Lab'





update CommunicationRecommendationRibbon
set 
Description='Offer visual and engaging video tutorials to demonstrate how to use the new technology.',
WhyUseIt='To simplify the learning process through a practical demonstration and foster adoption.',
ModifiedOn=GETDATE()
where Title='Tutorial'



update CommunicationRecommendationRibbon
set Title='Watercooler Dialogue Experience',
Description='Consider leveraging the Watercooler Dialogue Experience to align leaders through honest and safe conversations.',
WhyUseIt='To allow leaders to freely discuss critical barriers that they foresee.',
ModifiedOn=GETDATE()
where Title='Watercooler Dialogue'





update CommunicationRecommendationRibbon
set 
Description='Craft “what’s in it for me” communications to convey key messages to the impacted audiences.',
WhyUseIt='To not only understand the significance of change but also make it personal and derive direct value for the end-user.',
ModifiedOn=GETDATE()
where Title='WIIFM messaging'


IF NOT EXISTS (SELECT 1 FROM Intervention)
BEGIN
    INSERT INTO Intervention (Name, RowStatusUId, CorrelationUId, CreatedBy, CreatedOn, ModifiedBy, ModifiedOn)  
    VALUES 
    ('Culture and behavior', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL),
    ('Operating model', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL),
    ('Training', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL),
    ('Other', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL),
    ('Leadership alignment', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL),
    ('Process', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL),
    ('Change network', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL),
    ('None', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL),
    ('Communications and engagement', '00100000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', NULL, GETDATE(), NULL, NULL);
END;

IF EXISTS (SELECT 1 FROM Intervention WHERE NAME = 'Training')
BEGIN
UPDATE Intervention SET NAME='Talent and skilling' WHERE NAME='Training'
UPDATE Intervention SET NAME='Change network activities' WHERE NAME='Change network'
UPDATE Intervention SET NAME='Internal alignment' WHERE NAME='Leadership alignment'
 
	IF NOT EXISTS (SELECT 1 FROM Intervention WHERE NAME='Adoption measurement')
	BEGIN
	INSERT into Intervention (name,rowstatusuid) 
	  values ('Adoption measurement','00100000-0000-0000-0000-000000000000'),
			 ('External stakeholders','00100000-0000-0000-0000-000000000000'),
			 ('Labor relations','00100000-0000-0000-0000-000000000000'),
			 ('Learning','00100000-0000-0000-0000-000000000000')
	END
END

