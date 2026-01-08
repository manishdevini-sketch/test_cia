// react
import React, { useState } from 'react';

// mui
import { Box, Typography, useTheme, Theme, useMediaQuery } from '@mui/material';
import useGenerateSummary from 'src/hooks/backend/useGenerateSummary';
import useClientLabel from 'src/hooks/backend/useClientLabel';
import NoDataTab from 'src/stories/components/Tab/NoDataTab';
// import { useSelector } from 'react-redux';
// import { TRootState } from 'src/redux/rootReducer';
import CISummaryOrganization from 'src/stories/components/CISummaryOrganization/CISummaryOrganization';
import { getImpactvalue } from 'src/stories/components/CISummaryOrgHeatMap/Utils';
import CISummaryPersona from 'src/stories/components/CISummaryPersona/CISummaryPersona';
import CISummaryCategory from 'src/stories/components/CISummaryCategory/CISummaryCategory';
// Active tab style function (with shrinking effect from the left, excluding text)
export const activeTabStyle = (theme: Theme) => ({
  backgroundColor: theme.newPalette.surface[96], // Active background color
  color: theme.newPalette.texts[20], // Active text color
});

// Inactive tab style function (without transition)
export const inactiveTabStyle = (theme: Theme) => ({
  backgroundColor: theme.newPalette.surface[92], // Inactive background color
  color: theme.newPalette.texts[35], // Inactive text color
  '&:hover': {
    backgroundColor: theme.newPalette.surface[96], // Hover background for inactive tab
  },
  '&:focus-visible': {
    outlineOffset: theme.spacing(1),
    outline: `2px solid ${theme.newPalette.blue[50]}`, // Focus outline for inactive tab
    border: '2px solid transparent', // No border for inactive tab
  },
});

// Tab component
export default function Tab({
  title,
  CISummarydata,
  pageType,
  projectId,
  programId,
  value,
  setValue,
  defaultActiveTab,
  setDefaultActiveTab,
}) {
  // const isShgButtonClicked = useSelector((state: TRootState) => state.communication.shgBtnClicked);

  // const [value, setValue] = useState(isShgButtonClicked ? 1 : 0);
  // const [defaultActiveTab, setDefaultActiveTab] = useState();
  const [defaultOrgSortOrder, setDefaultOrgSortOrder] = useState();
  const [defaultPersonaSortOrder, setDefaultPersonaSortOrder] = useState();
  const [defaultCategoryCollapes, setDefaultCategoryCollapes] = useState();
  const theme = useTheme(); // Access the theme for palette colors

  const getCategoryData = (level, category) =>
    CISummarydata?.organization?.[level]?.map((stakeholder) => ({
      name: stakeholder.name ?? '',
      score: stakeholder[category] ?? 0, // Provide default value 0
      scale: getImpactvalue(stakeholder[category]) ?? '', // Provide default value ''
    })) ?? []; // Fallback to empty array if undefined

  const L4AvgCatPeopleFromApi = getCategoryData('level04', 'people');
  const L3AvgCatPeopleFromApi = getCategoryData('level03', 'people');
  const L4AvgCatProcessFromApi = getCategoryData('level04', 'process');
  const L3AvgCatProcessFromApi = getCategoryData('level03', 'process');
  const L4AvgCatTechnologyFromApi = getCategoryData('level04', 'technology');
  const L3AvgCatTechnologyFromApi = getCategoryData('level03', 'technology');
  const L1AvgCatPeopleFromApi = getCategoryData('level01', 'people');
  const L1AvgCatProcessFromApi = getCategoryData('level01', 'process');
  const L1AvgCatTechnologyFromApi = getCategoryData('level01', 'technology');

  const peopleSubCategories = [
    {
      name: 'Culture and behavior',
      score: CISummarydata?.category?.people?.cultureBehaviorChange?.score ?? 0, // Default to 0 if undefined
      scale: CISummarydata?.category?.people?.cultureBehaviorChange?.scale ?? 'Very Low', // Default to empty string if undefined
      L4AvgSubCat: CISummarydata?.category?.people?.cultureBehaviorChange?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }], // Fallback to empty object with default values if undefined
      L3AvgSubCat: CISummarydata?.category?.people?.cultureBehaviorChange?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0, // Default to 0 if undefined
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low', // Default to empty string if undefined
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }], // Fallback to empty array if undefined
    },
    {
      name: 'Employee experience',
      score: CISummarydata?.category?.people?.employeeExperience?.score ?? 0,
      scale: CISummarydata?.category?.people?.employeeExperience?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.people?.employeeExperience?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.people?.employeeExperience?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Inclusion and diversity',
      score: CISummarydata?.category?.people?.ide?.score ?? 0,
      scale: CISummarydata?.category?.people?.ide?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.people?.ide?.stakeholderDetails?.map((stakeholder) => ({
        name: stakeholder.name ?? '',
        score: stakeholder.impactScore ?? 0,
        scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
      })) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.people?.ide?.stakeholderDetails?.map((stakeholder) => ({
        name: stakeholder.name ?? '',
        score: stakeholder.impactScore ?? 0,
        scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
      })) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Leadership',
      score: CISummarydata?.category?.people?.leadership?.score ?? 0,
      scale: CISummarydata?.category?.people?.leadership?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.people?.leadership?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.people?.leadership?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Learning and skilling',
      score: CISummarydata?.category?.people?.learningSkilling?.score ?? 0,
      scale: CISummarydata?.category?.people?.learningSkilling?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.people?.learningSkilling?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.people?.learningSkilling?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
  ];

  const processSubCategories = [
    {
      name: 'Governance',
      score: CISummarydata?.category?.process?.governance?.score ?? 0,
      scale: CISummarydata?.category?.process?.governance?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.process?.governance?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.process?.governance?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Operating model',
      score: CISummarydata?.category?.process?.opModel?.score ?? 0,
      scale: CISummarydata?.category?.process?.opModel?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.process?.opModel?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.process?.opModel?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Organizational design',
      score: CISummarydata?.category?.process?.orgDesign?.score ?? 0,
      scale: CISummarydata?.category?.process?.orgDesign?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.process?.orgDesign?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.process?.orgDesign?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Process and procedures',
      score: CISummarydata?.category?.process?.processProcedure?.score ?? 0,
      scale: CISummarydata?.category?.process?.processProcedure?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.process?.processProcedure?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.process?.processProcedure?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Roles and responsibilities',
      score: CISummarydata?.category?.process?.rolesResponsibilities?.score ?? 0,
      scale: CISummarydata?.category?.process?.rolesResponsibilities?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.process?.rolesResponsibilities?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.process?.rolesResponsibilities?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Sustainability',
      score: CISummarydata?.category?.process?.sustainability?.score ?? 0,
      scale: CISummarydata?.category?.process?.sustainability?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.process?.sustainability?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.process?.sustainability?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Ways of working',
      score: CISummarydata?.category?.process?.workingWays?.score ?? 0,
      scale: CISummarydata?.category?.process?.workingWays?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.process?.workingWays?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.process?.workingWays?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
  ];

  const tecnologySubCategories = [
    {
      name: 'Data and analytics',
      score: CISummarydata?.category?.technology?.dataAnalytics?.score ?? 0,
      scale: CISummarydata?.category?.technology?.dataAnalytics?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.technology?.dataAnalytics?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.technology?.dataAnalytics?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Insights and reporting',
      score: CISummarydata?.category?.technology?.insightsReporting?.score ?? 0,
      scale: CISummarydata?.category?.technology?.insightsReporting?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.technology?.insightsReporting?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.technology?.insightsReporting?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Security',
      score: CISummarydata?.category?.technology?.security?.score ?? 0,
      scale: CISummarydata?.category?.technology?.security?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.technology?.security?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.technology?.security?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Systems and platforms',
      score: CISummarydata?.category?.technology?.systemPlatform?.score ?? 0,
      scale: CISummarydata?.category?.technology?.systemPlatform?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.technology?.systemPlatform?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.technology?.systemPlatform?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
    {
      name: 'Tools and templates',
      score: CISummarydata?.category?.technology?.toolsTemplate?.score ?? 0,
      scale: CISummarydata?.category?.technology?.toolsTemplate?.scale ?? 'Very Low',
      L4AvgSubCat: CISummarydata?.category?.technology?.toolsTemplate?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
      L3AvgSubCat: CISummarydata?.category?.technology?.toolsTemplate?.stakeholderDetails?.map(
        (stakeholder) => ({
          name: stakeholder.name ?? '',
          score: stakeholder.impactScore ?? 0,
          scale: getImpactvalue(stakeholder.impactScore) ?? 'Very Low',
        })
      ) ?? [{ name: ' ', score: 0, scale: 'Very Low' }],
    },
  ];
  const transformedPayloadForAI = {
    programName: pageType === 'program' ? title : '',
    projectName: pageType === 'project' ? title : '',
    People: {
      score: CISummarydata?.category?.people?.score ?? 0,
      scale: CISummarydata?.category?.people?.scale ?? '',
      L3AvgCat: L3AvgCatPeopleFromApi,
      L4AvgCat: L4AvgCatPeopleFromApi,
      L1AvgCat: L1AvgCatPeopleFromApi,
      subCategories: peopleSubCategories,
      top3SubCategories: peopleSubCategories
        .filter((subCategory) => (subCategory.score ?? 0) > 0) // Filter out scores of 0
        .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level04: L4AvgCatPeopleFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0) // Filter out scores of 0
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level03: L3AvgCatPeopleFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0) // Filter out scores of 0
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level01: L1AvgCatPeopleFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0) // Filter out scores of 0
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
    },
    Process: {
      score: CISummarydata?.category?.process?.score ?? 0,
      scale: CISummarydata?.category?.process?.scale ?? '',
      L3AvgCat: L3AvgCatProcessFromApi,
      L4AvgCat: L4AvgCatProcessFromApi,
      L1AvgCat: L1AvgCatProcessFromApi,
      subCategories: processSubCategories,
      top3SubCategories: processSubCategories
        .filter((subCategory) => (subCategory.score ?? 0) > 0)
        .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level04: L4AvgCatProcessFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0)
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level03: L3AvgCatProcessFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0)
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level01: L1AvgCatProcessFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0)
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
    },
    Technology: {
      score: CISummarydata?.category?.technology?.score ?? 0,
      scale: CISummarydata?.category?.technology?.scale ?? '',
      L1AvgCat: L1AvgCatTechnologyFromApi,
      L3AvgCat: L3AvgCatTechnologyFromApi,
      L4AvgCat: L4AvgCatTechnologyFromApi,
      subCategories: tecnologySubCategories,
      top3SubCategories: tecnologySubCategories
        .filter((subCategory) => (subCategory.score ?? 0) > 0)
        .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level04: L4AvgCatTechnologyFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0)
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level03: L3AvgCatTechnologyFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0)
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
      top3Level01: L1AvgCatTechnologyFromApi.filter((subCategory) => (subCategory.score ?? 0) > 0)
        .sort((a, b) => {
          if ((b.score ?? 0) !== (a.score ?? 0)) {
            return (b.score ?? 0) - (a.score ?? 0); // Sort by score (descending)
          }
          return a.name.localeCompare(b.name); // Sort by name alphabetically if scores are equal
        })
        .slice(0, 3)
        .map((subCategory) => subCategory.name),
    },
  };

  // interface CardSummaryAiText {
  //   consolidtated_summary?: string[];

  //   people_summary?: string[];
  //   process_summary?: string[];
  //   technology_summary?: string[];
  // }

  // Dynamic dummy data for the tabs
  const tabs =
    pageType === 'project'
      ? [{ label: 'Category' }, { label: 'Organization' }, { label: 'Personas' }]
      : [{ label: 'Category' }, { label: 'Organization' }];
  const { aiGeneratedData } = useGenerateSummary(transformedPayloadForAI);

  const { clientLabel } = useClientLabel();
  const titles =
    pageType === 'project'
      ? [clientLabel.level01, clientLabel.level02, clientLabel.level03, clientLabel.level04]
      : [clientLabel.level01, clientLabel.level02, clientLabel.level03];

  // Content for each tab's panel
  const panels = [
    {
      content:
        CISummarydata.category && CISummarydata.category.totalCICount > 0 ? (
          <CISummaryCategory
            aiGeneratedData={aiGeneratedData}
            category={CISummarydata?.category}
            programId={programId}
            projectId={projectId}
            onChangeCollapse={(category) => setDefaultCategoryCollapes(category)}
            defaultCollapse={defaultCategoryCollapes ?? true}
          />
        ) : (
          <NoDataTab isPersona={false} />
        ),
    },
    {
      content: (
        <CISummaryOrganization
          organizationData={CISummarydata?.organization}
          category={CISummarydata?.category}
          titles={titles}
          programId={programId}
          projectId={projectId}
          defaultActiveTab={defaultActiveTab ?? titles.length - 1}
          onChangeActiveTab={(index) => setDefaultActiveTab(index)}
          sortOrgOrder={defaultOrgSortOrder ?? 'desc'}
          onChangeOrgSortOrder={(order) => setDefaultOrgSortOrder(order)}
        />
      ),
    },
    {
      content: (
        <CISummaryPersona
          category={CISummarydata?.category}
          personaData={CISummarydata?.Personas}
          programId={programId}
          projectId={projectId}
          sortPersonaOrder={defaultPersonaSortOrder ?? 'desc'}
          onChangePersonaSortOrder={(order) => setDefaultPersonaSortOrder(order)}
        />
      ),
    },
  ];

  const handleTabChange = (index: number) => {
    setValue(index);
  };

  // Colors from the theme
  const activeTabStyleProps = activeTabStyle(theme); // Get active tab style
  const inactiveTabStyleProps = inactiveTabStyle(theme); // Get inactive tab style

  const isXLScreen = useMediaQuery(theme.breakpoints.up('xl'));
  const isLGScreen = useMediaQuery(theme.breakpoints.between('lg', 'xl'));
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const getwidth = () => {
    if (isXLScreen) {
      return theme.spacing(163.4);
    }
    if (isLGScreen) {
      return theme.spacing(142.3);
    }
    if (isMediumScreen) {
      return theme.spacing(112.3);
    }
    // Provide a default value if none of the above conditions are met
    return '100%';
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      {/* Tab Navigation */}
      <Box sx={{ display: 'flex', flexDirection: 'row' }}>
        {tabs.map((tab, index) => {
          const isActive = value === index;

          return (
            <Box
              key={tab.label}
              sx={{
                height: theme.spacing(6),
                maxWidth: theme.spacing(15.4),
                width: 'auto', // Full width of the tab
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                cursor: 'pointer',
                borderRadius: `${theme.spacing(1)} ${theme.spacing(1)} 0 0`, // Rounded corners
                border: 'none',
                mr: theme.spacing(1), // Dynamic margin for active tab isActive ? theme.spacing(2.25) :
                ...(isActive ? activeTabStyleProps : inactiveTabStyleProps), // Apply active or inactive style
              }}
              onClick={() => handleTabChange(index)}
            >
              <Typography
                sx={{
                  ...theme.newTypography.label.regular.l, // Use predefined typography from the theme
                  padding: theme.spacing(1.5), // Padding inside the tab (12px -> theme.spacing(1.5))
                  '&:focus-visible': {
                    outlineOffset: theme.spacing(1),
                  },
                }}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleTabChange(index);
                  }
                }}
              >
                {tab.label}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {/* Panel Content */}
      <Box
        sx={{
          width: getwidth(),
          height: 'auto',
          padding: theme.spacing(3),
          backgroundColor: theme.newPalette.surface[96],
          borderRadius: `0 ${theme.spacing(3)} ${theme.spacing(3)} ${theme.spacing(3)}`,
        }}
      >
        <Box>{panels[value].content}</Box>
      </Box>
    </Box>
  );
}
