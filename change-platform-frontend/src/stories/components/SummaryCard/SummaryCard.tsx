/* eslint-disable one-var */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable eqeqeq */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';

// mui
import { Typography, Stack, Divider, useTheme } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import Popper from '@mui/material/Popper';
import Modal from '@mui/material/Modal';

// components
import PillStatus from 'src/stories/components/Display/PillStatus';
import CategoryCard from 'src/stories/components/SummaryCard/CategoryCard';
import EmployeeExperienceDetailsModal from 'src/stories/components/EmployeeExperienceDetails/EmployeeExperienceDetailsModal';
import { EmployeeExperienceDetails } from 'src/stories/components/EmployeeExperienceDetails';

// constant
import { StatusEnum } from 'src/constants/commonValues';

// utils
import { compareValues } from 'src/utils/utils';

export interface SummaryCardItemProps {
  title: string;
  status: StatusEnum;
  chipLabel: string;
  // eslint-disable-next-line react/no-unused-prop-types
  chipColor: string;
  aIGenerated: string;
  // eslint-disable-next-line react/no-unused-prop-types
  bgColor: string;
  impactsText: string;
  data: Array<{
    label: string;
    levelValue: string;
    impactValue: string;
    status: StatusEnum;
    chipLabel: string;
  }>;
  overAllSummary?: string;
  collapsed?: boolean;
  handleCategoryClick: (event: any, item: any, category: string) => void;
  subCategory: string;
  opens: boolean;
  item: {
    label: string;
    levelValue: string;
    impactValue: string;
    status: StatusEnum;
    chipLabel: string;
    [x: string]: any;
  };
}

export const SubcategoryText = ({
  label,
  impactValue,
  levelValue,
  status,
}: {
  label: string;
  impactValue: string;
  levelValue: string;
  status: StatusEnum;
  // eslint-disable-next-line react/no-unused-prop-types
  chipLabel: string;
}) => {
  const theme = useTheme();

  const labelTextStyle = {
    color: theme.newPalette.texts[20],
    fontFamily: 'Graphik',
    fontWeight: '500',
    ...theme.newTypography.label.regular.m,
  };

  const subCategoryStyle = {
    color: theme.newPalette.texts[35],
    fontSize: theme.newTypography.body.regular.xs.fontSize,
    fontWeight: theme.newTypography.fontWeightRegular,
    lineHeight: theme.newTypography.label.regular.m.lineHeight,
    fontFamily: theme.newTypography.fontFamilySecondary,
  };

  const dividerStyle = {
    borderColor: '#E0E0E0',
    width: '100%',
  };

  return (
    <Stack direction="column" sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" sx={{ width: '100%' }}>
        <Stack direction="column">
          <Typography sx={labelTextStyle}>{label}</Typography>
          <Stack sx={{ marginBottom: theme.spacing(0.5) }} />
          <Typography sx={subCategoryStyle}>{impactValue}</Typography>
        </Stack>

        <Typography>
          <PillStatus
            status={status == undefined ? StatusEnum.NoImpact : status}
            pillColor={'transparent'}
            textColor={theme.newPalette.texts[20]}
            label={levelValue == 'null | null' ? 'No Impact | ' : levelValue}
            iconColor={theme.newPalette.grape[30]}
            sxProps={{
              margin: 0,
              padding: 0,
              marginRight: levelValue === 'No Impact |' ? theme.spacing(0.9) : null,
            }}
          />
        </Typography>
      </Stack>
      <Stack sx={{ marginBottom: theme.spacing(1.25) }} />
      <Divider sx={dividerStyle} />
    </Stack>
  );
};

const SummaryCard = ({
  data,
  programId,
  projectId,
  overAllSummary,
  defaultCollapse,
  onChangeCollapse,
}) => {
  const theme = useTheme();
  const [collapsed, setCollapsed] = useState(defaultCollapse);

  const handleToggleCollapse = () => {
    setCollapsed((prevState) => !prevState);
    onChangeCollapse(!collapsed);
  };
  const cardInfoStyle = {
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    ...theme.newTypography.label.regular.l,
    marginRight: theme.spacing(1),
  };

  const [popupData, setPopupData] = useState<any>();
  const [category, setCategory] = useState<string>('');
  const [subCategory, setSubCategory] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // const [open, setOpen] = React.useState(false);
  // const handleOpen = () => setOpen(true);

  // const modalStyle = {
  //   position: 'absolute',
  //   left: '50%',
  //   top: '10%',
  //   transform: 'translate(-50%, -50%)',

  //   bgcolor: 'background.paper',
  // };

  const handleCategoryClick = (event: React.MouseEvent<HTMLElement>, item, category) => {
    if (item.impactValue == '0 impacts | 0%' || !item.ciList.length) {
      return;
    }

    setAnchorEl(anchorEl ? null : event.currentTarget);

    setSubCategory(item.label.replace(/\s+/g, '').toLowerCase());
    setCategory(category.toLowerCase());
    const sortedCI = [...item.ciList].sort((a, b) => a.name.localeCompare(b.name));
    const sortedSG = [...item.stakeholderDetails].sort((a, b) => a.name.localeCompare(b.name));
    setPopupData({ ...item, ciList: sortedCI, stakeholderDetails: sortedSG });
  };
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const opens = Boolean(anchorEl);
  const id = opens ? 'simple-popper' : undefined;
  const [isFullScreen, setIsFullScreen] = useState(false);
  const handleClose = () => {
    setIsFullScreen(false);
  };

  const handleSort = (header, type) => {
    const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    const sortedData =
      type === 'ciList' ? [...popupData.ciList] : [...popupData.stakeholderDetails];
    sortedData.sort((a, b) => {
      let valueA, valueB;
      switch (header) {
        case 'Impact':
          valueA = a.impactScore;
          valueB = b.impactScore;
          break;
        case 'CIs':
          valueA = a.ciCount;
          valueB = b.ciCount;
          break;
        case 'Perception':
          valueA = a.perception?.toUpperCase();
          valueB = b.perception?.toUpperCase();
          break;
        default:
          valueA = a.name.toUpperCase();
          valueB = b.name.toUpperCase();
          break;
      }

      return compareValues(valueA, valueB, sortOrder);
    });

    setPopupData({ ...popupData, [type]: sortedData });
    setSortOrder(newSortOrder);
  };

  return (
    <Stack direction="column" rowGap={2} sx={{ padding: 1, borderRadius: 2 }}>
      <Stack direction="row" columnGap={1.25}>
        {data?.map((item) => (
          <CategoryCard
            key={item.title} // Assuming title is unique, replace with a unique identifier if available
            title={item.title}
            status={item.status}
            chipLabel={item.chipLabel}
            chipColor={item.chipColor}
            bgColor={item.bgColor}
            aIGenerated={item.aIGenerated}
            impactsText={item.impactsText}
            data={item.data}
            collapsed={collapsed}
            handleCategoryClick={handleCategoryClick}
            subCategory={subCategory}
            opens={opens}
            item={item}
          />
        ))}

        {!isFullScreen && (
          <Popper id={id} open={opens} anchorEl={anchorEl}>
            <EmployeeExperienceDetails
              open={opens}
              setOpen={setAnchorEl}
              employeeExperienceData={popupData}
              category={category}
              subCategory={subCategory}
              isFullScreen={isFullScreen}
              setIsFullScreen={setIsFullScreen}
              programId={programId}
              projectId={projectId}
              handleSort={(header, type) => handleSort(header, type)}
            />
          </Popper>
        )}
        {isFullScreen && (
          <Modal
            open={isFullScreen}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <EmployeeExperienceDetailsModal
              employeeExperienceData={popupData}
              setOpen={setAnchorEl}
              category={category}
              subCategory={subCategory}
              isFullScreen={isFullScreen}
              setIsFullScreen={setIsFullScreen}
              programId={programId}
              projectId={projectId}
              handleSort={(header, type) => handleSort(header, type)}
            />
          </Modal>
        )}
      </Stack>

      <Stack
        direction="row"
        display="flex"
        alignItems="center"
        justifyContent="center"
        onClick={handleToggleCollapse}
      >
        <Typography
          sx={{
            cursor: 'pointer',
            fontFamily: 'Graphik',
            fontSize: '14px',
            fontWeight: '500',
            lineHeight: '19.6px',
            color: theme.newPalette.texts[20],
          }}
        >
          {collapsed ? 'Show subcategories' : 'Hide subcategories'}
        </Typography>
        {collapsed ? <ExpandMoreIcon /> : <ExpandLessIcon />}
      </Stack>
      <Typography sx={cardInfoStyle}>{overAllSummary}</Typography>
    </Stack>
  );
};

export default SummaryCard;
