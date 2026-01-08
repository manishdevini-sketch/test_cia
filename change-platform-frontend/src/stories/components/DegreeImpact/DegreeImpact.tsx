// @mui
import {
  Button,
  Box,
  styled,
  IconButton,
  Card,
  CardContent,
  Stack,
  Typography,
  useTheme,
  Modal,
  Divider,
} from '@mui/material';
import PillStatus from 'src/stories/components/Display/PillStatus';
import React, { useState } from 'react';
import { Tooltip } from 'src/stories/components/Tooltip';
import { FilledButton } from 'src/stories/components/Button';
// redux
import { setIsBulkUploadOpen } from 'src/redux/slices/common';
import { dispatch } from 'src/redux/store';
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import { ProjectEditorAccess } from 'src/auth/role-access-groups';

// icons
import { Close } from '@mui/icons-material';

// static
import { subCategoryModalText } from 'src/_cmp_static';

export enum status {
  Sort = 'sort',
  None = 'none',
}
const temporaryDegreeImpactData = [
  {
    title: 'People',
    mainStatus: 'Very High',
    selectionOptions: [
      { title: 'Culture and behaviour', status: 'No Impact' },
      { title: 'Employee experience', status: 'Very Low' },
      { title: 'Inclusion and diversity', status: 'Low' },
      { title: 'Leadership', status: 'Medium' },
      { title: 'Learning skills', status: 'Very High' },
    ],
  },
  {
    title: 'Process',
    mainStatus: 'Medium',
    selectionOptions: [
      { title: 'Governance', status: 'Very high' },
      { title: 'Operational model', status: 'Low' },
      { title: 'Org design', status: 'High' },
      { title: 'Process procedure', status: 'Very Low' },
      { title: 'Sustainability', status: 'No Impact' },
      { title: 'Roles responsibilities', status: 'Low' },
    ],
  },
  {
    title: 'Techonology',
    mainStatus: 'Very Low',
    selectionOptions: [
      { title: 'Data analysis', status: 'High' },
      { title: 'Insight and reporting', status: 'No impact' },
      { title: 'Security', status: 'Low' },
      { title: 'System and platforms', status: 'Very High' },
      { title: 'Tools and templates', status: 'Very Low' },
    ],
  },
];

const ModalInner = styled(Box)(({ theme }) => ({
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 1184,
  backgroundColor: theme.newPalette.surface[95],
  borderRadius: theme.spacing(2),
  padding: theme.spacing(5),
}));

const ModalHeader = styled('div')({
  display: 'flex',
  justifyContent: 'space-between',
});

const SubCategoryCard = styled('div')({
  display: 'flex',
  justifyContent: 'space-between',
});

const ModalCard = styled(Card)(({ theme }) => ({
  width: 356,
  minHeight: 432,
  borderRadius: theme.spacing(2),
}));

const StyledFilledButton = styled(FilledButton)(({ theme }) => ({
  width: 80,
  height: 34,
  backgroundColor: theme.newPalette.common.black,
  borderRadius: theme.spacing(2),
  padding: theme.spacing(2),
  display: 'flex',
  alignSelf: 'flex-end',
}));

const StyledTypography = styled(Typography)(({ theme }) => ({
  width: 110,
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: theme.newPalette.common.white,
  // backgroundColor: theme.palette.cmp.grape30,
  backgroundColor: theme.newPalette.cmp.grape90,
  borderRadius: theme.palette.cmp.cardBorderRadius,
}));

const CardHeader = styled(CardContent)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  width: '100%',
  backgroundColor: theme.newPalette.common.white,
  height: 88,
}));

const CardBody = styled(CardContent)(() => ({
  width: '100%',
  minHeight: 88,
}));

const CardBodyHeaderRow = styled('div')(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  width: '100%',
  padddingTop: 8,
  paddingLeft: 8,
  paddingRight: 8,
  color: theme.newPalette.texts[35],
}));

const CardBodyRow = styled('div')(() => ({
  display: 'flex',
  justifyContent: 'space-between',
  width: '100%',
  height: 40,
  paddingLeft: 8,
  paddingRight: 8,
  borderBottom: '2px solid #F2F2F2',
}));

const handleMainStatus = (status, theme) => {
  let textColor = theme.newPalette.cmp.grape30;
  let bgColor = theme.newPalette.cmp.grape90;

  if (status === 'Very High') {
    textColor = theme.newPalette.common.white;
    bgColor = theme.newPalette.cmp.grape30;
  } else if (status === 'High') {
    textColor = theme.newPalette.common.white;
    bgColor = theme.newPalette.cmp.grape40;
  } else if (status === 'Medium') {
    textColor = theme.newPalette.common.white;
    bgColor = theme.newPalette.cmp.grape50;
  } else if (status === 'Low') {
    bgColor = theme.newPalette.cmp.grape70;
    textColor = theme.newPalette.common.white;
  }

  return (
    <Stack>
      {status === subCategoryModalText.noImpactText ? (
        <StyledTypography
          sx={{
            ...theme.newTypography.label.medium.s,
            color: textColor,
            backgroundColor: bgColor,
          }}
        >
          {subCategoryModalText.noImpactText}
        </StyledTypography>
      ) : (
        <PillStatus label={status} status={status} />
      )}
    </Stack>
  );
};

const subCategoryModalHeader = (setIsOpen, theme) => (
  <ModalHeader>
    <Typography gap={2} sx={theme.typography.infoModalHeadline}>
      {subCategoryModalText.title}
    </Typography>
    <IconButton
      onClick={() => setIsOpen(false)}
      sx={{
        mb: 'auto',
        padding: 0,
        '&:hover': {
          backgroundColor: 'transparent',
        },
        '&:focus-visible': {
          outline: `2px solid ${theme.newPalette.action.focus}`,
          outlineOffset: theme.spacing(0.8),
        },
      }}
    >
      <Close />
    </IconButton>
  </ModalHeader>
);

const renderSubCategoryCard = (item, theme) => (
  <ModalCard>
    <CardHeader>
      <Typography variant="h4" alignSelf={'center'}>
        {item?.title}
      </Typography>
      {handleMainStatus(item?.mainStatus, theme)}
    </CardHeader>
    <Divider sx={{ borderColor: theme.newPalette.surface[95], borderBottomWidth: 4, padding: 0 }} />
    <CardBody>
      <CardBodyHeaderRow>
        <Typography sx={{ ...theme.typography.bodyLabel }} variant="caption">
          {subCategoryModalText.subCategoryBodyText}
        </Typography>
        <Typography sx={{ ...theme.typography.bodyLabel }} variant="caption">
          {subCategoryModalText.subCategoryBodyImpactAndScore}
        </Typography>
      </CardBodyHeaderRow>
      {item?.selectionOptions?.map((option) => (
        <CardBodyRow key={'option.title'}>
          <Typography
            variant="caption"
            alignSelf={'center'}
            sx={{ ...theme.typography.headlineLabelSemiboldMedium }}
          >
            {option.title}
          </Typography>
          <Typography
            variant="caption"
            alignSelf={'center'}
            sx={{ ...theme.typography.headlineLabelSemiboldMedium }}
          >
            {option.status}
          </Typography>
        </CardBodyRow>
      ))}
    </CardBody>
  </ModalCard>
);
const handleBulkUploadOpen = (isOpen: boolean) => dispatch(setIsBulkUploadOpen(isOpen));

const renderSubCategoryModalBody = (setIsOpen, theme, subcategories) => (
  <Stack rowGap={1}>
    {subCategoryModalHeader(setIsOpen, theme)}
    <Typography sx={{ pr: 1 }}>{subCategoryModalText.bodyDescription}</Typography>
    <SubCategoryCard>
      {subcategories.map((item) => renderSubCategoryCard(item, theme))}
    </SubCategoryCard>
    <StyledFilledButton
      sx={{ margin: '30px auto 0 auto' }}
      onClick={() => setIsOpen(false)}
      size="small"
    >
      <Typography sx={theme.typography.headlineLabelSemiboldMedium}>
        {subCategoryModalText.closeButtonText}
      </Typography>
    </StyledFilledButton>
  </Stack>
);

const subCategoryModal = (isOpen, setIsOpen, theme, subcategories) => (
  <Modal
    open={isOpen || false}
    onClose={() => setIsOpen(false)}
    aria-labelledby="modal-title"
    aria-describedby="modal-description"
  >
    <ModalInner>
      <Box id="modal-description">
        {renderSubCategoryModalBody(setIsOpen, theme, subcategories)}
      </Box>
    </ModalInner>
  </Modal>
);

// to be update the degreeImpactData
// interface DegreeImpactProps {
//   degreeImpactData?: [];
// }

export const DegreeImpact = ({ subcategories }) => {
  const [isOpen, setIsOpen] = useState(false);
  const theme = useTheme();
  return (
    <Tooltip
      title={subCategoryModal(isOpen, setIsOpen, theme, subcategories)}
      arrow={false}
      open={isOpen}
      PopperProps={{
        disablePortal: true,
      }}
      componentsProps={{
        tooltip: {
          sx: {
            backgroundColor: 'transparent',
          },
        },
      }}
      disableFocusListener
      disableHoverListener
      disableTouchListener
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: 'bold',
          color: 'black',
          cursor: 'pointer',
          textDecoration: 'underline',
        }}
        onClick={() => setIsOpen(true)}
      >
        Show sub-categories
      </Typography>
    </Tooltip>
  );
};
