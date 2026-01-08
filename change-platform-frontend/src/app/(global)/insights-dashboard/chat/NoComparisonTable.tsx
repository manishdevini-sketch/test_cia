'use client';

// mui
import { useTheme, Stack, Typography, alpha } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

// next
import { useRouter } from 'next/navigation';

// paths
import { PATH_PAGE } from 'src/routes/paths';

// components
import { OutlinedChatButton } from 'src/stories/components/Button';

// redux
import { useDispatch } from 'react-redux';
import {
  setIsChatOpen,
  setIsFabOpen,
  VAQueryCategory,
  VaAccessDimensions,
} from 'src/redux/slices/cid';

// static
import {
  top_Focus_nodata,
  communications_no_data,
  changeIntensity_no_data,
  comparison_no_data,
  NO_DISCOVERABILITY_DATA,
  summerizeImpacts_no_data,
} from 'src/_cmp_static/_cmp_chat';

export interface ChatErrorProps {
  category?: string;
  accessDimension?: string;
  isNODiscoverabilityData?: boolean;
}

export const NoComparisonTable = ({
  category,
  accessDimension,
  isNODiscoverabilityData,
}: ChatErrorProps) => {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useDispatch();

  const getMessage = (cat, acc) => {
    // no discoverability data msg
    if (isNODiscoverabilityData) {
      return NO_DISCOVERABILITY_DATA;
    }

    // top_Focus_nodata msg
    if (
      cat === VAQueryCategory.TOP_FOCUS ||
      (cat === VAQueryCategory.PROGRAM_RISK && acc === VaAccessDimensions.PROGRAM) ||
      (cat === VAQueryCategory.PROJECT_RISK && acc === VaAccessDimensions.PROJECT) ||
      (cat === VAQueryCategory.STAKEHOLDER && acc === VaAccessDimensions.STAKEHOLDER)
    ) {
      return top_Focus_nodata[acc];
    }

    // comparison_no_data msg
    if (
      acc === VaAccessDimensions.ENTERPRISE &&
      (cat === VAQueryCategory.PROGRAM_RISK ||
        cat === VAQueryCategory.PROJECT_RISK ||
        cat === VAQueryCategory.STAKEHOLDER)
    ) {
      return comparison_no_data[cat];
    }

    // changeIntensity_no_data msg
    if (cat === VAQueryCategory.CHANGE_INTENSITY) {
      return changeIntensity_no_data[acc];
    }

    // communications_no_data msg
    if (cat === 'COMMUNICATIONS') {
      return communications_no_data[acc];
    }
    if(cat=== 'KEY_THEMES'|| cat=== 'KNOW_FEEL_DO'){
      return summerizeImpacts_no_data['KEYTHEMES'];

    }
  };

  const message = getMessage(category, accessDimension);

  return (
    <Stack
      direction="row"
      padding={theme.spacing(3)}
      sx={{
        width: { xl: '870px', lg: '710px', xs: '710px' },
        borderRadius: '16px',
        boxShadow: `0px 2px 8px 0px ${alpha('#636363', 0.2)}`,
      }}
    >
      <InfoOutlinedIcon
        sx={{
          color: theme.newPalette.primary.main,
          width: { xl: '40px', lg: '32px', xs: '32px' },
          height: { xl: '40px', lg: '32px', xs: '32px' },
          marginRight: { xl: theme.spacing(3), lg: theme.spacing(2), xs: theme.spacing(2) },
        }}
      />
      <Stack direction="column">
        <Typography
          sx={{
            ...theme.vaTypography.title.h4.medium,
            color: theme.newPalette.texts[20],
            marginBottom: theme.spacing(1),
          }}
        >
        {(category=== 'KEY_THEMES'|| category=== 'KNOW_FEEL_DO')?	"There are not enough change impacts for this group": "Not enough data"}
        </Typography>
        <Typography
          sx={{
            ...theme.vaTypography.bodyS.regular,
            color: theme.newPalette.texts[20],
            marginBottom: theme.spacing(3),
          }}
        >
          {message}
        </Typography>

        <OutlinedChatButton
          sx={{
            width: '173px',
            height: '40px',
            ...theme.newTypography.button.m,
            color: theme.newPalette.texts[20],
            border: `1px solid ${theme.palette.cmp.stroke60Bright}`,
            textTransform: 'none',
          }}
          onClick={() => {
            router.push(`${PATH_PAGE.cmpMyPrograms}`);
            dispatch(setIsChatOpen(false));
            dispatch(setIsFabOpen(false));
          }}
        >
          Go to programs
        </OutlinedChatButton>
      </Stack>
    </Stack>
  );
};

export default NoComparisonTable;
