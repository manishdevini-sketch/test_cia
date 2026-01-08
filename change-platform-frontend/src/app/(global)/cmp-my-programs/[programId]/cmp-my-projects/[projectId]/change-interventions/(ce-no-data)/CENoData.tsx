'use client';

// @mui
import { Stack, useTheme } from '@mui/material';

// mock
import { noDataContent } from 'src/_cmp_static';

// components
import { CENoDataCard } from '@/change-interventions/(ce-no-data)/CENoDataCard';
import { SectionTitle } from 'src/stories/components/SectionTitle';

export const CENoData = ({ programId }: { programId: string }) => {
  const theme = useTheme();
  let idCounter = 0;

  function generateUniqueId() {
    return `id-${idCounter++}`;
  }
  return (
    <Stack mt={25}>
      <SectionTitle title={noDataContent(programId, theme).mainTitle} />
      {noDataContent(programId, theme).cards.map((card, index) => (
        <CENoDataCard
          key={generateUniqueId()}
          title={card.title}
          description={card.description}
          link={card.link}
          buttonTitle={card.buttonTitle}
          buttonIcon={card.buttonIcon}
          hasIcon
        />
      ))}
    </Stack>
  );
};
