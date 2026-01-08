// @mui
import { Grid, Pagination, Stack, useTheme } from '@mui/material';

// types
import { InsightsCardData } from 'src/@types/project';

// components
import MixedBoldText from 'src/stories/components/MixedBoldText/MixedBoldText';
import { ProjectInsights } from 'src/stories/components/ProjectInsights';

// react
import { useState } from 'react';

type ProjectInsightsListProps = {
  programId: string;
  cardData: InsightsCardData[];
  altText?: string;
};

const cardsPerPage = 3;

const ProjectInsightsList = ({ programId, cardData, altText }: ProjectInsightsListProps) => {
  const theme = useTheme();
  const [currentPage, setCurrentPage] = useState(1);

  const indexOfLastItem = currentPage * cardsPerPage;
  const indexOfFirstItem = indexOfLastItem - cardsPerPage;
  const currentItems = cardData?.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handlePagination = (event: React.ChangeEvent<unknown>, page: number) => {
    event.preventDefault();
    paginate(page);
  };

  return (
    <Stack direction="column" rowGap={5.5} sx={{ width: '100%' }}>
      <Grid container spacing={1.25}>
        {currentItems?.map((card) => (
          <Grid item xs={4} key={card.id}>
            <ProjectInsights
              programId={programId}
              cardData={card}
              link={card.link}
              sx={{ fontSize: theme.newTypography.title.h3 }}
              actionButtonIcon={'mdi:arrow-forward'}
              actionButtonProps={{
                target: '_blank',
              }}
              altText={altText}
            />
          </Grid>
        ))}
      </Grid>
      <Stack direction="row" alignItems="center" justifyContent="flex-end" p={1}>
        <MixedBoldText
          words={[
            `${currentPage}`,
            ' of ',
            `${Math.ceil(cardData.length / cardsPerPage)}`,
            ' Recommendations',
          ]}
          wordsInBold={[0, 1]}
        />
        <Pagination
          count={Math.ceil(cardData.length / cardsPerPage)}
          page={currentPage}
          onChange={handlePagination}
          sx={{
            display: 'flex',
            alignSelf: 'end',
            '& .MuiPaginationItem-page': { display: 'none' },
            'button:focus-visible': {
              background: 'transparent',
              ...theme.accessibility.focusVisible(),
            },
            '& .MuiPaginationItem-previousNext': {
              margin: theme.spacing(0, 0, 0, 2.75),
              padding: 0,
              width: 20,
              height: 20,
            },
          }}
        />
      </Stack>
    </Stack>
  );
};

export default ProjectInsightsList;
