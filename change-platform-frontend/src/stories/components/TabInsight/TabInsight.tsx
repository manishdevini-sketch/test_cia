import React from 'react';
import { Tabs, Tab, useTheme, Theme, Box } from '@mui/material';

export const activeTabStyle = (theme: Theme) => ({
  backgroundColor: theme.newPalette.surface[96],
  padding: theme.spacing(1.5),
  color: theme.newPalette.texts[20],
  fontSize: 16,
  fontFamily: 'Graphik',
  fontWeight: 400,
  borderBottom: 'none',
  '&:active': {
    borderBottom: 'none',
  },
});

export const inactiveTabStyle = (theme: Theme) => ({
  backgroundColor: theme.newPalette.surface[90],
  color: theme.newPalette.texts[44],
  padding: theme.spacing(1.5),
  fontSize: 16,
  fontWeight: 400,
  fontFamily: 'Graphik',
  '&:hover': {
    backgroundColor: theme.newPalette.surface[96],
  },
  '&:focus-visible': {
    outlineOffset: theme.spacing(1),
    outline: `2px solid transparent`,
    border: '2px solid transparent',
  },
});

const TabPanel = ({
  value,
  index,
  children,
}: {
  value: number;
  index: number;
  children: React.ReactNode;
}) =>
  value === index ? (
    <Box
      sx={{
        padding: '32px 0',
        backgroundColor: '#F5F5F5',
        minWidth: { xl: 1310, lg: 1140, md: 900 },
        boxShadow: '0 0 0 100vmax #F5F5F5',
        clipPath: 'inset(0 -100vmax)',
      }}
    >
      {children}
    </Box>
  ) : null;

interface TabInsightProps {
  tabs: { label: string; content: React.ReactNode }[];
  activeTab: number;
  onTabChange: (tabIndex: number) => void;
  isdisableTab?: boolean;
}

function TabInsight({ tabs, activeTab, onTabChange, isdisableTab }: TabInsightProps) {
  const theme = useTheme();

  const activeTabStyleProps = activeTabStyle(theme);
  const inactiveTabStyleProps = inactiveTabStyle(theme);

  const handleTabChange = (event: React.ChangeEvent<unknown>, newValue: number) => {
    onTabChange(newValue);
  };

  return (
    <Box sx={{ '.MuiTabs-indicator': { backgroundColor: 'transparent' } }}>
      <Tabs value={activeTab} onChange={handleTabChange}>
        {tabs.map((tab, index) => (
          <Tab
            key={index}
            label={tab.label}
            disabled={isdisableTab}
            sx={{
              textTransform: 'none',
              ...(activeTab === index ? activeTabStyleProps : inactiveTabStyleProps),
              '&:not(:last-of-type)': { marginRight: 1 },
            }}
          />
        ))}
      </Tabs>
      {tabs.map((tab, index) => (
        <TabPanel key={index} value={activeTab} index={index}>
          {activeTab === index ? tab.content : null}
        </TabPanel>
      ))}
    </Box>
  );
}

export default TabInsight;
