// react
import React, { useEffect, useState } from 'react';

// mui
import { Box } from '@mui/system';

// components
import SummaryCard from 'src/stories/components/SummaryCard/SummaryCard';
import NoDataTab from 'src/stories/components/Tab/NoDataTab';
import { getImpactvalue } from '@/stories/components/CISummaryOrgHeatMap/Utils';

// utils
import { roundToZeroDecimal, roundToOneDecimal } from 'src/utils/utils';

const CISummaryCategory = ({
  aiGeneratedData,
  category,
  programId,
  projectId,
  onChangeCollapse,
  defaultCollapse,
}) => {
  enum StatusEnum {
    VeryHigh = 'Very High',
    High = 'High',
    Medium = 'Medium',
    Low = 'Low',
    VeryLow = 'Very Low',
  }

  interface StakeholderDetail {
    id: string;
    name: string;
    impactScoreScale: string;
    impactScore: number;
    ciCount: number;
    perception: string;
  }

  interface CIList {
    id: string;
    name: string;
  }

  interface SubCategory {
    impactedCICount: number;
    percentage: number;
    score: number | null;
    scale: string | null;
    ciList?: CIList[] | null;
    stakeholderDetails?: StakeholderDetail[] | null;
  }

  interface Category {
    impactedCICount: number;
    percentage: number;
    score: number;
    scale: string;
    ciList: CIList[] | null;
    stakeholderDetails: StakeholderDetail[] | null;
    [key: string]: any;
  }

  interface ApiResponse {
    category: {
      people: Category;
      process: Category;
      technology: Category;
    };
  }

  interface TransformedData {
    title: string;
    chipLabel: string;
    status: StatusEnum;
    chipColor: string;
    bgColor: string;
    impactsText: string;
    aIGenerated: string;
    data: {
      label: string;
      levelValue: string;
      impactValue: string;
      chipLabel: string;
      status: StatusEnum;
      ciList?: CIList[];
      stakeholderDetails?: StakeholderDetail[];
    }[];
    ciList: CIList[];
    stakeholderDetails: StakeholderDetail[];
    label: string;
    levelValue: string;
    impactValue: string;
  }

  const getSubCategories = (title: string): {} | {} => {
    const subCategories = {
      people: {
        cultureBehaviorChange: 'Culture and behavior',
        employeeExperience: 'Employee experience',
        ide: 'Inclusion and diversity',
        leadership: 'Leadership',
        learningSkilling: 'Learning and skilling',
      },
      process: {
        governance: 'Governance',
        opModel: 'Operating model',
        orgDesign: 'Organizational design',
        processProcedure: 'Process and procedures',
        rolesResponsibilities: 'Roles and responsibilities',
        sustainability: 'Sustainability',
        workingWays: 'Ways of working',
      },

      technology: {
        dataAnalytics: 'Data and analytics',
        insightsReporting: 'Insights and reporting',
        security: 'Security',
        systemPlatform: 'Systems and platforms',
        toolsTemplate: 'Tools and templates',
      },
    };
    return subCategories[title.toLocaleLowerCase()] ?? {};
  };

  const transformDatas = (data): TransformedData[] => {
    const mapCategory = (
      title: string,
      categoryData: Category,
      bgColor: string,
      aIGenerated: string
    ): TransformedData => {
      const subCategories = Object.keys(getSubCategories(title));
      const categoryDataPercentageForCITitle = roundToZeroDecimal(categoryData?.percentage);
      return {
        title,
        chipLabel: `${getImpactvalue(categoryData?.score)} | ${roundToOneDecimal(categoryData?.score)}`,
        status: StatusEnum[categoryData?.scale?.replace(' ', '') as keyof typeof StatusEnum],
        chipColor: '#FFFFFF',
        bgColor,
        impactsText: `${categoryData?.impactedCICount} impact${categoryData?.impactedCICount > 1 ? 's' : ''} | ${categoryDataPercentageForCITitle}%`,
        aIGenerated,
        data: subCategories?.map((subCategoryKey) => {
          const subCategory = categoryData[subCategoryKey] as SubCategory;
          const scKeyName = subCategoryKey
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, (str) => str.toUpperCase());
          const getSubCatName = getSubCategories(title)[subCategoryKey] ?? '';
          const subCategoryPercentageForCI = roundToZeroDecimal(subCategory?.percentage);
          return {
            label: getSubCatName,
            levelValue: `${(console.log('test', subCategory?.scale), subCategory?.scale)} | ${roundToOneDecimal(subCategory?.score)}`,
            impactValue: `${subCategory?.impactedCICount ?? 'No'} impact${subCategory?.impactedCICount > 1 ? 's' : ''} | ${subCategoryPercentageForCI ?? 0}%`,
            chipLabel: `${getImpactvalue(categoryData?.score)} | ${roundToOneDecimal(categoryData?.score)}`,
            status: StatusEnum[subCategory?.scale?.replace(' ', '') as keyof typeof StatusEnum],
            ciList: subCategory?.ciList ?? [],
            stakeholderDetails: subCategory?.stakeholderDetails ?? [],
          };
        }),
        ciList: categoryData?.ciList ?? [],
        stakeholderDetails: categoryData?.stakeholderDetails ?? [],
        label: title,
        levelValue: `${categoryData?.scale} | ${roundToOneDecimal(categoryData?.score)}`,
        impactValue: `${categoryData?.impactedCICount ?? 'No'} impacts | ${categoryData?.percentage ?? 0}%`,
      };
    };
    return [
      mapCategory(
        'People',
        data?.people,
        '#3D0099',
        Array.isArray(aiGeneratedData?.people_summary)
          ? aiGeneratedData?.people_summary?.[0]
          : aiGeneratedData?.people_summary
      ),
      mapCategory(
        'Process',
        data?.process,
        '#8F66FF',
        Array.isArray(aiGeneratedData?.process_summary)
          ? aiGeneratedData?.process_summary?.[0]
          : aiGeneratedData?.process_summary
      ),
      mapCategory(
        'Technology',
        data?.technology,
        '#D3CCFF',
        Array.isArray(aiGeneratedData?.technology_summary)
          ? aiGeneratedData?.technology_summary?.[0]
          : aiGeneratedData?.technology_summary
      ),
    ];
  };
  const [transformedData, setTransformedData] = useState<TransformedData[]>([]);
  useEffect(() => {
    setTransformedData(transformDatas(category));
  }, [category, aiGeneratedData]);
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      {category ? (
        <SummaryCard
          overAllSummary={aiGeneratedData?.consolidtated_summary}
          data={transformedData}
          programId={programId}
          projectId={projectId}
          defaultCollapse={defaultCollapse}
          onChangeCollapse={onChangeCollapse}
        />
      ) : (
        <NoDataTab isPersona={false} />
      )}
    </Box>
  );
};

export default CISummaryCategory;
