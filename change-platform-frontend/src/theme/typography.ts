import { pxToRem, responsiveFontSizes } from '../utils/getFontValue';

// ----------------------------------------------------------------------

// const FONT_PRIMARY = 'Public Sans, sans-serif'; // Google Font
const FONT_PRIMARY = 'Graphik, Verdana';
// const FONT_SECONDARY = 'CircularStd, sans-serif'; // Local Font

const typography = {
  fontFamily: FONT_PRIMARY,
  fontWeightRegular: 400,
  fontWeightNormal: 500,
  fontWeightMedium: 600,
  fontWeightBold: 600,
  h1: {
    fontWeight: 400,
    lineHeight: 80 / 64,
    fontSize: pxToRem(40),
    letterSpacing: 2,
    ...responsiveFontSizes({ sm: 52, md: 58, lg: 64 }),
  },
  h2: {
    fontWeight: 400,
    lineHeight: 64 / 48,
    fontSize: pxToRem(32),
    ...responsiveFontSizes({ sm: 40, md: 44, lg: 48 }),
  },
  h3: {
    fontWeight: 400,
    lineHeight: 1.5,
    fontSize: pxToRem(24),
    ...responsiveFontSizes({ sm: 26, md: 30, lg: 32 }),
  },
  h4: {
    fontWeight: 400,
    lineHeight: 1.5,
    fontSize: pxToRem(20),
    ...responsiveFontSizes({ sm: 20, md: 24, lg: 24 }),
  },
  h5: {
    fontWeight: 400,
    lineHeight: 1.5,
    fontSize: pxToRem(18),
    ...responsiveFontSizes({ sm: 19, md: 20, lg: 20 }),
  },
  h6: {
    fontWeight: 400,
    lineHeight: 1.5,
    fontSize: pxToRem(20),
    ...responsiveFontSizes({ sm: 18, md: 18, lg: 24 }),
  },
  subtitle1: {
    fontWeight: 600,
    lineHeight: 1.5,
    fontSize: pxToRem(16),
  },
  subtitle2: {
    fontWeight: 600,
    lineHeight: 22 / 14,
    fontSize: pxToRem(14),
  },
  body1: {
    lineHeight: 1.5,
    fontSize: pxToRem(16),
  },
  body2: {
    lineHeight: 22 / 14,
    fontSize: pxToRem(14),
  },
  caption: {
    lineHeight: 1.5,
    fontSize: pxToRem(12),
    fontFamily: 'Arial',
  },
  overline: {
    fontWeight: 400,
    lineHeight: 1.5,
    fontSize: pxToRem(12),
    textTransform: 'uppercase',
  },
  button: {
    fontWeight: 400,
    lineHeight: 24 / 14,
    fontSize: pxToRem(14),
    textTransform: 'capitalize',
  },
  bodyRegularXtraSmall: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '20px',
  },
  bodyRegularSmall: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '20px',
  },
  bodyRegularSmallCardTable: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '22px',
  },
  bodyRegularSmallCard: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '24px',
  },
  bodyRegularLarge: {
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '36px',
  },
  headlineLabelSemiboldMedium: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '600',
    lineHeight: '18px',
  },
  headlineLabelMediumMedium: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '18px',
  },
  headlineLabelRegularLarge: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '32px',
  },
  dropzoneStatesTextLarge: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '19.6px',
  },
  dropzoneStatesTextLargeBold: {
    fontSize: '18px',
    fontStyle: 'normal',
    fontWeight: '700',
    lineHeight: '32px',
  },
  filterButtonText: {
    fontFeatureSettings: "'clig' off, 'liga' off",
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '20px',
  },
  datePickerDay: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '21px',
  },
  datePickerInput: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '22px',
  },
  dropdownElementSubtitleFont: {
    fontFeatureSettings: "'clig' off, 'liga' off",
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '22px',
  },
  dropdownElementTitleFont: {
    fontFeatureSettings: "'clig' off, 'liga' off",
    fontSize: '20px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '22px',
  },
  bodySpacedSmall: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '34px',
  },
  bodyMediumSmall: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '22px',
  },
  bodyMediumSmallCard: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '24px',
  },
  bodyMediumLarge: {
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '36px',
  },
  projectCardFont: {
    fontSize: '36px',
    fontWeight: '400',
    fontStyle: 'normal',
    lineHeight: '48px',
  },
  formSectionTitle: {
    fontSize: '18px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '32px',
  },
  surfaceTextDefault: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '18px',
  },
  surfaceTextSmall: {
    fontSize: '10px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '14px',
  },
  surfaceTextLarge: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: 600,
    lineHeight: '22px',
  },
  surfaceTextMedium: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '18px',
  },
  surfaceTextExtraSmall: {
    fontSize: '10px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '12px',
  },
  mainHeadingTitle: {
    fontWeight: 400,
    lineHeight: '64px',
    fontSize: '48px',
  },
  mainParagraph: {
    fontWeight: 400,
    lineHeight: '40px',
    fontSize: '24px',
  },
  stakeHolderDescription: {
    fontWeight: 400,
    lineHeight: '40px',
    fontSize: '24px',
  },
  pageSectionTitle: {
    fontSize: '36px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '48px',
  },
  pageSectionSubtitle: {
    fontSize: '18px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '24px',
  },
  graphTextSmall: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: 500,
    lineHeight: '14px',
  },
  graphAxis: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: 500,
    lineHeight: '12px',
  },
  graphTextExtraSmall: {
    fontSize: '10px',
    fontStyle: 'normal',
    fontWeight: 500,
  },
  buttonText: {
    fontFamily: FONT_PRIMARY,
    fontWeight: 500,
    fontSize: '18px',
    lineHeight: '24px',
  },
  headlineSection: {
    fontWeight: 400,
    fontSize: '32px',
    lineHeight: '44px',
  },
  headlineSectionBold: {
    fontWeight: 600,
    fontSize: '32px',
    lineHeight: '44px',
  },
  textSection: {
    fontWeight: 500,
    fontSize: '18px',
    lineHeight: '26px',
  },
  roundButtonText: {
    fontSize: '16px',
    lineHeight: '20px',
    fontWeight: 500,
    textTransform: 'capitalize',
  },
  subNavbar: {
    fontSize: '16px',
    lineHeight: '20px',
    fontWeight: 500,
  },
  chipText: {
    fontWeight: 600,
    fontSize: '12px',
    lineHeight: '16px',
  },
  outlineButtonText: {
    fontWeight: 500,
    fontSize: '16px',
    lineHeight: '20px',
  },
  selectOption: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '600',
  },
  changeImpactsCardTitle: {
    fontWeight: 400,
    fontSize: '24px',
    fontStyle: 'normal',
    lineHeight: '30px',
  },
  changeImpactsCardDescription: {
    fontWeight: 400,
    fontSize: '16px',
    fontStyle: 'normal',
    lineHeight: '24px',
  },
  changeImpactsCardButton: {
    fontWeight: 500,
    fontSize: '16px',
    fontStyle: 'normal',
    lineHeight: '20px',
  },
  editableSectionTitle: {
    fontWeight: 500,
    fontSize: '18px',
    lineHeight: '22px',
    fontStyle: 'normal',
  },
  editableSectionDescription: {
    fontWeight: 400,
    fontSize: '14px',
    lineHeight: '22px',
    fontStyle: 'normal',
  },
  plotOptionsCIStakeholder: {
    fontSize: '13px',
    fontWeight: 900,
  },
  legendCIStakeholder: {
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '15.6px',
  },
  calendarMonth: {
    fontSize: '24px',
    fontWeight: 500,
    fontStyle: 'normal',
    lineHeight: '30px',
  },
  detailsDetailsFreeText: {
    fontSize: '14px',
    fontWeight: 400,
    fontStyle: 'normal',
    lineHeight: '22px',
  },
  detailsDetailsFreeTextLink: {
    fontSize: '16px',
    fontWeight: 500,
    fontStyle: 'normal',
    lineHeight: '24px',
  },
  detailsBulkUpload: {
    fontSize: '16px',
    fontWeight: 500,
    fontStyle: 'normal',
    lineHeight: '24px',
  },
  pageSectionCtaLabel: {
    fontSize: '36px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '40px',
  },
  insightsCardTitle: {
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '31.68px',
  },
  insightsCardsLabelBold: {
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '30px',
  },
  insightsCardsLabel: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '24px',
  },
  footerText: {
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '20px',
  },
  emailToneButton: {
    fontWeight: 400,
    fontSize: '10px',
    lineHeight: '12px',
  },
  cidCardTitle: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '20px',
  },
  cidCardDescription: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '16px',
  },
  cidCardRisk: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '18px',
  },
  chatComponentTitle: {
    fontSize: '48px',
    fontStyle: 'normal',
    fontWeight: '300',
    lineHeight: '60px',
  },
  navBarLink: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '16px',
  },
  personaTextBold: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '600',
    lineHeight: '20px',
  },
  regularTextBoxBody: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '24px',
  },
  cardTitleSmall: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '24px',
  },
  changeImpactsCardDescriptionSmall: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '18px',
  },
  cardCtaLabelSmall: {
    fontSize: '20px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '26px',
  },
  infoModalHeadline: {
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '30px',
  },
  infoModalLevel: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '600',
    lineHeight: '20px',
  },
  infoModalDetail: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '20px',
  },
  italicTextEmailBody: {
    fontSize: '16px',
    fontStyle: 'italic',
    fontWeight: '400',
    lineHeight: '26px',
  },
  largeGraphTitle: {
    fontSize: '20px',
    fontStyle: 'normal',
    fontWeight: '600',
    lineHeight: '24px',
  },
  filledButtonText: {
    fontSize: '14px',
    lineHeight: '18px',
    weight: 500,
  },
  insightCtaLabelExtraSmall: {
    fontSize: '10px',
    fontStyle: 'normal',
    fontWeight: 500,
    lineHeight: '12px',
  },
  insightCardTitle: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '20px',
  },
  insightChipTextExtraSmall: {
    fontSize: '10px',
    fontStyle: 'normal',
    fontWeight: 600,
    lineHeight: '12px',
  },
  gallupStyleRegular: {
    fontFamily: FONT_PRIMARY,
    fontStyle: 'normal',
    fontWeight: 400,
  },
  gallupStyleNormal: {
    fontFamily: FONT_PRIMARY,
    fontStyle: 'normal',
    fontWeight: 500,
  },
  checkboxTitle: {
    fontStyle: 'normal',
    fontSize: '24px',
    lineHeight: '44px',
    fontWeight: 400,
  },
  checkboxSubtitle: {
    fontStyle: 'normal',
    fontSize: '18px',
    lineHeight: '44px',
    fontWeight: 600,
  },
  checkboxLabel: {
    fontStyle: 'normal',
    fontSize: '14px',
    lineHeight: '168%',
    fontWeight: 400,
  },
  tooltipTitle: {
    fontStyle: 'normal',
    fontSize: '12px',
    fontWeight: 400,
    lineHeight: '130%',
  },
  menuTitle: {
    fontFamily: FONT_PRIMARY,
    fontSize: '28px',
    lineHeight: '36px',
    fontWeight: 500,
  },
  menuSubTitle: {
    fontFamily: FONT_PRIMARY,
    fontSize: '12px',
    lineHeight: '15.6px',
    fontWeight: 400,
  },
  titleH1: {
    fontStyle: 'normal',
    fontSize: '48px',
    lineHeight: '59.52px',
    fontWeight: 400,
  },
  titleH4: {
    fontStyle: 'normal',
    fontSize: '20px',
    lineHeight: '27.2px',
    fontWeight: 400,
  },
  projectListText: {
    fontStyle: 'normal',
    fontSize: '12px',
    lineHeight: '15.6px',
    fontWeight: 400,
  },
  titleH2: {
    fontStyle: 'normal',
    fontWeight: 400,
    fontSize: '32px',
    lineHeight: '40px',
  },
  titleH3: {
    fontSize: '24px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '31.68px',
  },
  labelM: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '19.6px',
  },
  labelS: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '15.6px',
  },
  labelSMedium: {
    fontSize: '12px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '15.6px',
  },
  labelMMedium: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '17.92px',
  },
  labelMedium: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '19.6px',
  },
  labelChatButton: {
    fontSize: '1.125rem',
    fontStyle: 'normal',
    fontWeight: '500',
    lineHeight: '120%',
  },
  captionSemibold: {
    fontSize: '10px',
    fontStyle: 'normal',
    fontWeight: '600',
    lineHeight: '12px',
  },
  caption2: {
    fontSize: '10px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '12px',
  },
  bodyM: {
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '24px',
  },
  bodyS: {
    fontSize: '14px',
    fontStyle: 'normal',
    fontWeight: '400',
    lineHeight: '23.52px',
  },
} as const;

export default typography;

declare module '@mui/material/styles' {
  interface TypographyVariants {
    projectCardFont: React.CSSProperties;
    bodyRegularXtraSmall: React.CSSProperties;
    bodyRegularSmall: React.CSSProperties;
    bodyRegularSmallCardTable: React.CSSProperties;
    bodyRegularSmallCard: React.CSSProperties;
    bodyRegularLarge: React.CSSProperties;
    headlineLabelSemiboldMedium: React.CSSProperties;
    headlineLabelMediumMedium: React.CSSProperties;
    headlineLabelRegularLarge: React.CSSProperties;
    dropzoneStatesTextLarge: React.CSSProperties;
    dropzoneStatesTextLargeBold: React.CSSProperties;
    filterButtonText: React.CSSProperties;
    datePickerDay: React.CSSProperties;
    datePickerInput: React.CSSProperties;
    dropdownElementSubtitleFont: React.CSSProperties;
    dropdownElementTitleFont: React.CSSProperties;
    bodySpacedSmall: React.CSSProperties;
    bodyMediumSmall: React.CSSProperties;
    bodyMediumSmallCard: React.CSSProperties;
    bodyMediumLarge: React.CSSProperties;
    fontWeightNormal: number;
    formSectionTitle: React.CSSProperties;
    surfaceTextDefault: React.CSSProperties;
    surfaceTextSmall: React.CSSProperties;
    surfaceTextLarge: React.CSSProperties;
    surfaceTextMedium: React.CSSProperties;
    surfaceTextExtraSmall: React.CSSProperties;
    mainHeadingTitle: React.CSSProperties;
    mainParagraph: React.CSSProperties;
    stakeHolderDescription: React.CSSProperties;
    pageSectionTitle: React.CSSProperties;
    pageSectionSubtitle: React.CSSProperties;
    graphTextSmall: React.CSSProperties;
    graphTextExtraSmall: React.CSSProperties;
    graphAxis: React.CSSProperties;
    buttonText: React.CSSProperties;
    headlineSection: React.CSSProperties;
    headlineSectionBold: React.CSSProperties;
    textSection: React.CSSProperties;
    roundButtonText: React.CSSProperties;
    subNavbar: React.CSSProperties;
    chipText: React.CSSProperties;
    outlineButtonText: React.CSSProperties;
    selectOption: React.CSSProperties;
    changeImpactsCardTitle: React.CSSProperties;
    changeImpactsCardDescription: React.CSSProperties;
    changeImpactsCardButton: React.CSSProperties;
    editableSectionTitle: React.CSSProperties;
    editableSectionDescription: React.CSSProperties;
    plotOptionsCIStakeholder: React.CSSProperties;
    legendCIStakeholder: React.CSSProperties;
    calendarMonth: React.CSSProperties;
    detailsDetailsFreeText: React.CSSProperties;
    detailsDetailsFreeTextLink: React.CSSProperties;
    detailsBulkUpload: React.CSSProperties;
    pageSectionCtaLabel: React.CSSProperties;
    insightsCardTitle: React.CSSProperties;
    insightsCardsLabel: React.CSSProperties;
    insightsCardsLabelBold: React.CSSProperties;
    footerText: React.CSSProperties;
    emailToneButton: React.CSSProperties;
    cidCardTitle: React.CSSProperties;
    cidCardDescription: React.CSSProperties;
    cidCardRisk: React.CSSProperties;
    chatComponentTitle: React.CSSProperties;
    navBarLink: React.CSSProperties;
    personaTextBold: React.CSSProperties;
    regularTextBoxBody: React.CSSProperties;
    cardTitleSmall: React.CSSProperties;
    changeImpactsCardDescriptionSmall: React.CSSProperties;
    cardCtaLabelSmall: React.CSSProperties;
    infoModalLevel: React.CSSProperties;
    infoModalHeadline: React.CSSProperties;
    infoModalDetail: React.CSSProperties;
    italicTextEmailBody: React.CSSProperties;
    largeGraphTitle: React.CSSProperties;
    filledButtonText: React.CSSProperties;
    insightCtaLabelExtraSmall: React.CSSProperties;
    insightCardTitle: React.CSSProperties;
    insightChipTextExtraSmall: React.CSSProperties;
    gallupStyleRegular: React.CSSProperties;
    gallupStyleNormal: React.CSSProperties;
    checkboxTitle: React.CSSProperties;
    checkboxSubtitle: React.CSSProperties;
    checkboxLabel: React.CSSProperties;
    tooltipTitle: React.CSSProperties;
    menuTitle: React.CSSProperties;
    menuSubTitle: React.CSSProperties;
    projectListText: React.CSSProperties;
    titleH1: React.CSSProperties;
    titleH4: React.CSSProperties;
    titleH2: React.CSSProperties;
    titleH3: React.CSSProperties;
    labelM: React.CSSProperties;
    labelS: React.CSSProperties;
    labelSMedium: React.CSSProperties;
    labelMMedium: React.CSSProperties;
    labelMedium: React.CSSProperties;
    labelChatButton: React.CSSProperties;
    captionSemibold: React.CSSProperties;
    caption2: React.CSSProperties;
    bodyM: React.CSSProperties;
    bodyS: React.CSSProperties;
  }

  // allow configuration using `createTheme`
  interface TypographyVariantsOptions {
    projectCardFont?: React.CSSProperties;
    bodyRegularXtraSmall?: React.CSSProperties;
    bodyRegularSmall?: React.CSSProperties;
    bodyRegularSmallCardTable?: React.CSSProperties;
    bodyRegularSmallCard?: React.CSSProperties;
    headlineLabelSemiboldMedium?: React.CSSProperties;
    headlineLabelMediumMedium?: React.CSSProperties;
    headlineLabelRegularLarge?: React.CSSProperties;
    dropzoneStatesTextLarge?: React.CSSProperties;
    dropzoneStatesTextLargeBold?: React.CSSProperties;
    filterButtonText?: React.CSSProperties;
    datePickerDay?: React.CSSProperties;
    datePickerInput?: React.CSSProperties;
    dropdownElementSubtitleFont?: React.CSSProperties;
    dropdownElementTitleFont?: React.CSSProperties;
    bodySpacedSmall?: React.CSSProperties;
    bodyMediumSmall?: React.CSSProperties;
    bodyMediumSmallCard?: React.CSSProperties;
    bodyMediumLarge?: React.CSSProperties;
    fontWeightNormal?: number;
    formSectionTitle?: React.CSSProperties;
    surfaceTextDefault?: React.CSSProperties;
    surfaceTextSmall?: React.CSSProperties;
    surfaceTextLarge?: React.CSSProperties;
    surfaceTextMedium?: React.CSSProperties;
    surfaceTextExtraSmall?: React.CSSProperties;
    mainHeadingTitle?: React.CSSProperties;
    mainParagraph?: React.CSSProperties;
    stakeHolderDescription?: React.CSSProperties;
    pageSectionTitle?: React.CSSProperties;
    pageSectionSubtitle?: React.CSSProperties;
    graphTextSmall?: React.CSSProperties;
    graphTextExtraSmall?: React.CSSProperties;
    graphAxis?: React.CSSProperties;
    buttonText?: React.CSSProperties;
    headlineSection?: React.CSSProperties;
    headlineSectionBold?: React.CSSProperties;
    textSection?: React.CSSProperties;
    roundButtonText: React.CSSProperties;
    subNavbar: React.CSSProperties;
    chipText: React.CSSProperties;
    outlineButtonText: React.CSSProperties;
    selectOption: React.CSSProperties;
    changeImpactsCardTitle: React.CSSProperties;
    changeImpactsCardDescription: React.CSSProperties;
    changeImpactsCardButton: React.CSSProperties;
    editableSectionTitle: React.CSSProperties;
    editableSectionDescription: React.CSSProperties;
    plotOptionsCIStakeholder: React.CSSProperties;
    legendCIStakeholder: React.CSSProperties;
    calendarMonth: React.CSSProperties;
    detailsDetailsFreeText?: React.CSSProperties;
    detailsDetailsFreeTextLink?: React.CSSProperties;
    pageSectionCtaLabel: React.CSSProperties;
    insightsCardTitle: React.CSSProperties;
    insightsCardsLabel: React.CSSProperties;
    insightsCardsLabelBold: React.CSSProperties;
    footerText: React.CSSProperties;
    emailToneButton: React.CSSProperties;
    cidCardTitle: React.CSSProperties;
    cidCardDescription: React.CSSProperties;
    cidCardRisk: React.CSSProperties;
    chatComponentTitle: React.CSSProperties;
    navBarLink: React.CSSProperties;
    personaTextBold: React.CSSProperties;
    regularTextBoxBody: React.CSSProperties;
    cardTitleSmall: React.CSSProperties;
    changeImpactsCardDescriptionSmall: React.CSSProperties;
    cardCtaLabelSmall: React.CSSProperties;
    infoModalLevel: React.CSSProperties;
    infoModalHeadline: React.CSSProperties;
    infoModalDetail: React.CSSProperties;
    italicTextEmailBody: React.CSSProperties;
    largeGraphTitle: React.CSSProperties;
    filledButtonText: React.CSSProperties;
    insightCtaLabelExtraSmall: React.CSSProperties;
    insightCardTitle: React.CSSProperties;
    insightChipTextExtraSmall: React.CSSProperties;
    gallupStyleRegular: React.CSSProperties;
    gallupStyleNormal: React.CSSProperties;
    checkboxTitle: React.CSSProperties;
    checkboxSubtitle: React.CSSProperties;
    checkboxLabel: React.CSSProperties;
    tooltipTitle: React.CSSProperties;
    menuTitle: React.CSSProperties;
    menuSubTitle: React.CSSProperties;
    projectListText: React.CSSProperties;
    titleH1: React.CSSProperties;
    titleH4: React.CSSProperties;
    titleH2: React.CSSProperties;
    titleH3: React.CSSProperties;
    labelM: React.CSSProperties;
    labelS: React.CSSProperties;
    labelSMedium: React.CSSProperties;
    labelMMedium: React.CSSProperties;
    labelMedium: React.CSSProperties;
    labelChatButton: React.CSSProperties;
    captionSemibold: React.CSSProperties;
    caption2: React.CSSProperties;
    bodyM: React.CSSProperties;
    bodyS: React.CSSProperties;
  }
}

// Update the Typography's variant prop options
declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    projectCardFont: true;
    bodyRegularXtraSmall: true;
    bodyRegularSmall: true;
    bodyRegularSmallCardTable: true;
    bodyRegularSmallCard: true;
    bodyMediumSmall: true;
    bodyMediumSmallCard: true;
    bodyMediumLarge: true;
    headlineLabelSemiboldMedium: true;
    headlineLabelMediumMedium: true;
    headlineLabelRegularLarge: true;
    dropzoneStatesTextLarge: true;
    dropzoneStatesTextLargeBold: true;
    filterButtonText: true;
    datePickerDay: true;
    datePickerInput: true;
    dropdownElementSubtitleFont: true;
    dropdownElementTitleFont: true;
    bodySpacedSmall: true;
    fontWeightNormal: true;
    formSectionTitle: true;
    surfaceTextDefault: true;
    surfaceTextSmall: true;
    surfaceTextLarge: true;
    surfaceTextMedium: true;
    surfaceTextExtraSmall: true;
    mainHeadingTitle: React.CSSProperties;
    mainParagraph: React.CSSProperties;
    stakeHolderDescription: React.CSSProperties;
    pageSectionTitle: true;
    pageSectionSubtitle: true;
    graphTextSmall: true;
    graphTextExtraSmall: true;
    graphAxis: true;
    buttonText: true;
    headlineSection: true;
    headlineSectionBold: true;
    textSection: true;
    roundButtonText: true;
    subNavbar: true;
    chipText: true;
    outlineButtonText: true;
    selectOption: true;
    changeImpactsCardTitle: true;
    changeImpactsCardDescription: true;
    changeImpactsCardButton: true;
    editableSectionTitle: true;
    editableSectionDescription: true;
    plotOptionsCIStakeholder: true;
    legendCIStakeholder: true;
    calendarMonth: true;
    detailsDetailsFreeText: true;
    detailsDetailsFreeTextLink: true;
    pageSectionCtaLabel: true;
    insightsCardTitle: true;
    insightsCardsLabel: true;
    insightsCardsLabelBold: true;
    footerText: true;
    emailToneButton: true;
    cidCardTitle: true;
    cidCardDescription: true;
    cidCardRisk: true;
    chatComponentTitle: true;
    navBarLink: true;
    personaTextBold: true;
    regularTextBoxBody: true;
    cardTitleSmall: true;
    changeImpactsCardDescriptionSmall: true;
    cardCtaLabelSmall: true;
    infoModalLevel: true;
    infoModalHeadline: true;
    infoModalDetail: true;
    italicTextEmailBody: true;
    largeGraphTitle: true;
    filledButtonText: true;
    insightCtaLabelExtraSmall: true;
    insightCardTitle: true;
    insightChipTextExtraSmall: true;
    gallupStyleRegular: true;
    gallupStyleNormal: true;
    checkboxTitle: true;
    checkboxSubtitle: true;
    checkboxLabel: true;
    tooltipTitle: true;
    menuTitle: true;
    menuSubTitle: true;
    projectsListText: true;
    titleH1: React.CSSProperties;
    titleH4: true;
    titleH2: true;
    titleH3: true;
    labelM: true;
    labelS: true;
    labelSMedium: true;
    labelMMedium: true;
    labelMedium: true;
    labelChatButton: true;
    captionSemibold: true;
    caption2: true;
    bodyM: true;
    bodyS: true;
  }
}
