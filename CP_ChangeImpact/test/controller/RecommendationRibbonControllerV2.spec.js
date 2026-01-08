const sequelize = require("../../config/mockSequelize");
const { getCIRecommendationsV2 } = require("../../controller/RecommendationRibbonControllerV2");
const { API_ROLES } = require('@cp/common')

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
    const originalModule = jest.requireActual("../../config/mockSequelize");
    return {
        ...originalModule,
        query: jest.fn(),
        QueryTypes: {
            RAW: "raw",
        },
    };
});

const mockContext = {
    roles: [
        API_ROLES.EnterpriseAdminEditor
    ],
    userInfoUId: 'myUserId',
}

let input = {
    "people": {
        "cultureBehaviorChange": {
            "scale": "Medium"
        },
        "employeeExperience": {
            "scale": "Medium"
        },
        "ide": {
            "scale": "Low"
        },
        "leadership": {
            "scale": "Low"
        },
        "learningSkilling": {
            "scale": "Medium"
        },
        "scale": "Low"
    },
    "process": {
        "governance": {
            "scale": "Medium"
        },
        "opModel": {
            "scale": "High"
        },
        "orgDesign": {
            "scale": "Medium"
        },
        "processProcedure": {
            "scale": "Very High"
        },
        "rolesResponsibilities": {
            "scale": "High"
        },
        "sustainability": {
            "scale": "Low"
        },
        "workingWays": {
            "scale": "High"
        },
        "scale": "Medium"
    },
    "technology": {
        "dataAnalytics": {
            "scale": "Low"
        },
        "insightsReporting": {
            "scale": "Low"
        },
        "security": {
            "scale": "Low"
        },
        "systemPlatform": {
            "scale": "Low"
        },
        "toolsTemplate": {
            "scale": "Low"
        },
        "scale": "Low"
    }
}
describe("getCIRecommendationsV2", () => {
    afterEach(() => {
        jest.clearAllMocks()
    })

    it("success scenario : getCIRecommendationsV2", async () => {
        const mockPerceptionResult = [[{
            PerceptionPositiveCountPercentage: 64.81,
            PerceptionNegativeCountPercentage: 20.37
        }]]

        sequelize.query.mockResolvedValue(mockPerceptionResult);
        let expectedResult = [{"title":"Explore the change assets","recommendations":[{"title":"Talent Analytics Dashboard","description":"This analytics dashboard provides a suite of on-demand talent insights for select industries. It draws out insights on skills and behavior, jobs, automation potential, talent flow, employee value proposition, and culture.","whyUseIt":"Assess the impact of organizational culture and employer brand on financial performance; compare culture and employer brand dimensions; measure employee sentiment; and identify in-demand jobs and skills in the industry.","attributes":{"People":["Low",2,2.9],"CultureBehaviorChange":["Medium",3,2.5],"LearningSkilling":["Medium",3,2.3],"StakeholderPerception":["Negative",5,3]},"link":"https://kxdocuments.accenture.com/contribution/37c7059f-0aa8-461e-bd10-12332019ec68","shortFramedActivities":[],"longFramedActivities":[],"contact":"Asset POCs - jennifer.m.riebli@accenture.com, nicholas.brenner@accenture.com","attributesNumericScore":13,"rank":1,"totalWeight":10.7},{"title":"InsightScan","description":"This team performance tool measures perceived levels of psychological safety and motivation. It helps practitioners assess nine drivers of team effectiveness across four performance zones while providing AI-powered recommendations for behavioral change.","whyUseIt":"More effectively manage employee retention, burnout, and engagement. While also fostering a culture of inclusion, belonging, and team alignment.","attributes":{"EmployeeExperience":["Medium",3,1.8],"CultureBehaviorChange":["Medium",3,2.5],"WorkingWays":["High",4,2]},"link":"https://reinventionconsole.accenture.com/explore/asset-details/OGNlODc2YTktNzZjZC00YzdjLWI2OGUtMGVkNDlhMWE2NDZm/NzM2YjdiN2MtZmUyNS00NTA2LWEyOWMtYzRhMDYxNzc2MzU0","shortFramedActivities":[],"longFramedActivities":[],"contact":"Asset Owner - ilhan.scheer@accenture.com Asset POC - ansgar.nanke@accenture.com","attributesNumericScore":10,"rank":2,"totalWeight":6.3},{"title":"People Value Proposition","description":"This analytics asset leverages text analytics to assess public perception of an organization's Employee Value Proposition (EVP). It helps practitioners identify key talent drivers that attract or retain talent, evaluate the organization's digital footprint, and gain a more diverse and balanced perspective.","whyUseIt":"Understand the factors that shape the work environment, employee experience, employee engagement, and define the employer's standing in the market.","attributes":{"EmployeeExperience":["Medium",3,1.8],"StakeholderPerception":["Negative",5,3]},"link":"https://reinventionconsole.accenture.com/explore/asset-details/ODZhZjkxNTUtMmViNS00MjczLThiZDMtNzhmODI5YTdkN2Mx/ODQ2MTdmZmEtMjVlOC00MTg3LTg1NGEtNjA5NWY3OTBhY2Vm","shortFramedActivities":[],"longFramedActivities":[],"contact":"Asset Owner - timothy.i.gobran@accenture.com Asset POC - jojo.acharya@accenture.com","attributesNumericScore":8,"rank":3,"totalWeight":4.8}]},{"title":"Scale up with accelerators","recommendations":[{"title":"Persona Guidebook","description":"This template helps change practitioners outline persona overviews and provides a step-by-step guide for persona creation using the accelerator repository.","whyUseIt":"Create a user or group’s profile to better understand their needs, preferences, interests, and demographics.","attributes":{"ChangeImpacts":["All Cases",8,4],"SystemPlatform":["Low",2,2.1]},"link":"https://kxdocuments.accenture.com/contribution/1d5f4b56-edd1-425a-bc30-2de5b63ac780","shortFramedActivities":[],"longFramedActivities":[],"contact":"Accelerator POCs - pallav.anavatti@accenture.com, swati.rohatgi@accenture.com","attributesNumericScore":10,"rank":1,"totalWeight":6.1},{"title":"Change Maturity Model","description":"This methodology helps assess the maturity of an organization’s change capability across change deployment, oversight, measurement, staffing, journey management, alignment, and more.","whyUseIt":"Assess the organization's current capability and maturity in change, ensuring that capabilities align with change requirements.","attributes":{"ChangeImpacts":["All Cases",8,4]},"link":"https://kxdocuments.accenture.com/contribution/2b8bf076-93ad-40d7-a074-bfa48088fe45","shortFramedActivities":[],"longFramedActivities":[],"contact":"Accelerator POCs - shannon.adkins@accenture.com, wendy.k.cohen@accenture.com","attributesNumericScore":8,"rank":2,"totalWeight":4},{"title":"Talent Strategy Overview and Playbook","description":"This accelerator is a set of collaborative activities designed to fast-track talent strategy development and activation. It guides change practitioners through assessing the current state, researching emerging trends, defining talent ambition and strategy, building a talent roadmap, and planning activation.","whyUseIt":"Effectively assess, create, and unlock the potential of talent through strategic investments that drive talent growth and ambition.","attributes":{"ChangeImpacts":["All Cases",8,4]},"link":"https://kxdocuments.accenture.com/contribution/9404ffbc-1e13-4da2-b577-d10da88441e4","shortFramedActivities":[],"longFramedActivities":[],"contact":"Accelerator POCs - jacob.d.brumfield@accenture.com, emily.woollaston@accenture.com","attributesNumericScore":8,"rank":3,"totalWeight":4},{"title":"Organizational Experimentation","description":"This framework enables practitioners to experiment within the organizational ecosystem. It enables the application of design thinking principles through ideation to identify barriers (and potential solutions), pilot ideas, and scale the most successful ones.","whyUseIt":"To activate an organizational ecosystem that fosters a more innovative culture.","attributes":{"OrgDesign":["Medium",3,1.9],"CultureBehaviorChange":["Medium",3,2.5]},"link":"https://kxdocuments.accenture.com/contribution/f56e16c3-e887-4242-9b2f-2cab6625783d","shortFramedActivities":[],"longFramedActivities":[],"contact":"Accelerator POC - joe.hildebrand@accenture.com","attributesNumericScore":6,"rank":4,"totalWeight":4.4},{"title":"Talent Transformation Accelerator Workshop","description":"This immersive, data-driven workshop fosters collaborative problem-solving to define the talent implications of business strategy. It accelerates alignment, informs investment decisions, sparks innovative talent solutions, and showcases the \"Accenture way\".","whyUseIt":"Gain clarity on talent needs, drive alignment, make smarter investment decisions, and accelerate solution development.","attributes":{"People":["Low",2,2.9],"Process":["Medium",3,2.8]},"link":"https://kxdocuments.accenture.com/contribution/bf1af2fa-6730-4f22-827d-af61aae7f3a7","shortFramedActivities":[],"longFramedActivities":[],"contact":"Accelerator POCs - allison.m.horn@accenture.com, emily.woollaston@accenture.com","attributesNumericScore":5,"rank":5,"totalWeight":5.699999999999999}]},{"title":"Activate change through action","recommendations":[{"title":"Assess the Organization with an Outside-In and Inside-Out Scan","description":"Outside-in and inside-out scans guide you through scanning organizational culture, identifying internal and external barriers, assessing leadership acumen, and conducting employee listening activities.","whyUseIt":"Build a deep understanding of the project context to formulate an appropriate change strategy.","attributes":{"Leadership":["Low",2,2.6],"OrgDesign":["Medium",3,1.9],"CultureBehaviorChange":["Medium",3,2.5]},"link":"https://kxdocuments.accenture.com/contribution/8463999a-8ded-4a1b-80c3-79b637e98ef5","shortFramedActivities":[],"longFramedActivities":[{"label":"Inside-Out Initial Discovery","description":["Conduct structured interviews with impacted stakeholders to understand organizational culture and change history.","Explore listening tools (e.g., InsightsScan, Org Agility Assessment, Culture DNA, Remesh, Transformation GPS) to gather actional insights on stakeholder motivations, attitudes, behaviors, inclusivity, diversity, concerns, and needs.","Analyze collected data, summarize findings, and incorporate relevant metrics from assessment tools.","Based on insights, identify critical improvement areas and plan change interventions to mitigate concerns."]},{"label":"Outside-In Initial Discovery","description":["Conduct external research to understand market trends leveraging Culture MRI, public research reports, and CXO-reported business trends.","Explore new age outside-in discovery techniques such as touchless web-scraping to assess customer and employee perception.","Apply natural language processing to job community portals and leadership speeches, translating insights into business strategies.","Gather and analyze data, summarize results, and incorporate relevant assessment metrics."]}],"contact":"Not applicable for activities","attributesNumericScore":8,"rank":1,"totalWeight":7},{"title":"90-Day Activation Plan","description":"Leverage the change strategy to create an agile 90-day activation plan with exercises that help build a view of change interventions by sprints and timelines.","whyUseIt":"More effectively and efficiently plan for the change activities that need to be performed over the next 90 days.","attributes":{"ChangeImpacts":["All Cases",8,4]},"link":"https://kxdocuments.accenture.com/Contribution/3de59c2b-a59b-4da4-baa3-331680375b57","shortFramedActivities":["Leverage the 90-day activation plan template and populate change steps and tasks relevant to your program, aligning them with the key phases: Reimagine the Future, Spark the Movement, and Embed Lasting Change.","Map the change steps and tasks to work packages and sprints (1 sprint = 2 weeks).","Assign owners, statuses, and deadlines for each task within the sprints.","Maintain a sprint backlog with a list of incomplete tasks that will roll over into the next sprint for completion.","Track the progress using a dashboard to be able to adapt and accommodate any unforeseen events."],"longFramedActivities":[],"contact":"Not applicable for activities","attributesNumericScore":8,"rank":2,"totalWeight":4},{"title":"Clarify Business Strategy","description":"Refine business and change strategies by identifying intent through stakeholder interviews and evaluating existing tools and resources.","whyUseIt":"Develop a shared clarity and alignment for formulating the change strategy.","attributes":{"ChangeImpacts":["All Cases",8,4]},"link":"","shortFramedActivities":["Engage with sponsors to understand and review the existing enterprise context.","Assess key elements such as strategy, vision, structure, charter, brand platform, communications, standards, processes, policies, and lessons learned.","Evaluate ongoing strategic initiatives focused on delivering 360° value.","Analyze successful approaches within the organization for insights and best practices."],"longFramedActivities":[],"contact":"Not applicable for activities","attributesNumericScore":8,"rank":3,"totalWeight":4}]}]
        const result = await getCIRecommendationsV2(input, "8BF207C5-3C33-419E-9BBE-05E738AF3C3F", "PROGRAM");
        // console.log("---", JSON.stringify(result))
        expect(result).toEqual(expectedResult);
    });


});