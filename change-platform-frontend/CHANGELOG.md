# Changelog

All notable changes to this project will be documented in this file. Mention only high-level changes such as completed features and epics or major fixes.

The format is inspired by on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

##### Added

##### Fixed

##### Changed

##### Removed

## [1.2.0]

### 2024-07-17

##### Added

- Add Modals for stakeholders, locations and business processes to storybook ([14308](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/14308))
- Role-based access control implementation with RoleBasedGuard and useRoles hook ([13463](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/13463))
- Add new packages: @azure/identity, @azure/keyvault-secrets and react-secure-storage for macronization ([11462](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/11462))
- Add react video player component ([7056]) (https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/7056/)
- Add loading animation component in chat ([7156](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/7156/))
- Integrate paretos solution alongside openai chat ([7127](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/7127/))
- Right panel components for the CID Dashboard ([6585](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6585/))
- CI Dashboard page with chat Functionality ([6574](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6574/))
- Generic Error Page ([6548](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6548/))
- Stakeholder Detail Page ([6404](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6404))
- Communications Details ([3387](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/3387))
- Section title storybook ([4803](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4803))
- Creating frequency component in storybook ([3371](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/3371))
- Change Impact Table: Filter Component ([3373](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/3373/))
- Azure DevOps: make processes smoother ([5313](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5313/))
- Rounded Button added to stroybook ([4804](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4804))
- Add Organization Dropdown component in Change Impacts Page ([4787](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4787))
- Program Overview: Program Insights ([3454](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/3454))
- Page Heading Section Title and Subtitle ([4802](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4802))
- Add MultiElementDivider in Storybook ([5565](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5565/))
- Layout for DatePicker component ([5402](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5402/))
- Comms & Engamgement Detail Page: Heading Section ([5419](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5419/))
- New Layout for DatePicker component ([6000](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6000/))
- Communication Detail General Overview Section([6282](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6282))
- Add StakeholderPrioritization component in storybook ([6476](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6476/))

##### Fixed

##### Changed

- Upgrade to nextjs version 14 ([14399](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/14399))
- ESO Authentication, accounts, roles & access tokens are now fully managed by MSAL / MS Authentication Library ([13463](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/13463))
- Updated @azure/msal-browser and @azure/msal-react to latest versions. ([13463](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/13463))
- Migrated the ENV variables to use macronization using config.ts and config_macro.ts ([11462](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/11462))
- All date format changed to US standard MMDDYYYY([6702](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6702/))
- Migrated overview, stakeholder analysis and change impacts analysis pages to the project-level ([6534](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6534/))
- Change header navigation bar to mini menu style ([6503](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6503))
- Refactored stakeholder data structure ([6404](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/6404))
- Project Insights - Title, Subtitle component - No data state ([5136](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5136))
- Change Impact Analysis Page: Title & Subtitle component - no-data state ([5138](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5138))
- Migrate all Pipelines of the fableplus ressource group to the new tenant ([4815](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4815))
- Change Impact Analysis Page: Heatmap section - Build engagement card ([4794](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4794))
- Disable Ripple Effect globally ([4805](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4805))
- Program Overview: Renaming of color ([3454](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/3454) )
- Change Imports of the component that using MultiElementDivider ([5565](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5565/))
- Details Title Section component ([5662](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5662/))

##### Removed

- Remove multiElementDivider in the src/components ([5565](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/5565/))

## [0.13.0]

### 2023-10-13

##### Added

- Change Impacts Analysis: Perception by Stakeholder section & graph component ([4790](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4790))
- Create multiselect dropdown with checklist component ( [3375](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/3375))
- Communications Details: Create Communication Status component ( [3376](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/3376))
- Added precommit & push hooks ([4602](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4602))

##### Fixed

- UI bug in CI Table ([4647](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4647))
- Footer not as expected ([4648](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4648))
- Change impact: Change impact perception graph not aligned with figma at tablet BP ([4792](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4792))
- Overall Table pagination style broken at Tablet BP ([4783](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4783))
- Remove redundant section on CI Details ([4857](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4857))
- fixes for CI Summary chart layout problems ([4743](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4743))
- Stakeholder Breakpoint Issue Fix ([4742](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4742))

##### Changed

- Update ChangePlatform-FE-dev.yml for Azure Pipelines ([0000])
- Footer not as expected ([4648](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4648))
- Change impact: Change impact perception graph not aligned with figma at tablet BP ([4792](https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/4792))

##

## [0.12.0]

### 2023-09-29

## [0.11.0]

### 2023-09-15

##### Added

- CI stakeholder perception stacked bar chart ([6230])
- Recommendation section for CI summary and perception stakeholder chart ([6505])
- Add bulk upload error summary ([6233])
- Add previous bulk upload page ([6279])

##### Changed

- Customize breadcrumbs on all pages ([6766])
- Update heatmap component on change impact page ([6231])

## [0.10.0]

### 2023-09-01

##### Added

- Add stakeholder prioritization graph ([5201])
- Add My Projects page ([5521])
- Add projects and components view ([5521])
- Introduce storybook workflow ([5536])

## [0.9.0]

### 2023-08-24

##### Added

- Add change impact detail page ([4863])
- Add experience graph to Stakeholder page ([5198])
- Add Stakeholder Analysis page and components ([5196])

##### Changed

- Add nextjs 13 app router structure, migrate first pages ([5140])
