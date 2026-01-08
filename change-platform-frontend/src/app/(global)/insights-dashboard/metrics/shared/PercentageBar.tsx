import { Typography, Stack } from '@mui/material';
import { PercentageBarItem } from 'src/@types/metricsPanel/percentageBarItem';

export interface PercentageBarProps {
  items: PercentageBarItem[];
}

export const PercentageBar = ({ items }: PercentageBarProps) => {
  const totalValue = items.reduce(
    (accumulator, currentValue) => accumulator + (currentValue ? currentValue.value : 0),
    0
  );

  const newItems = items.map((item) => ({
    color: item.color,
    percentage: Math.floor(100 * (item.value / totalValue)),
  }));
  let idCounter = 0;

  function generateUniqueId() {
    return `id-${idCounter++}`;
  }
  return (
    <Stack direction={'row'}>
      {newItems.map((item, i) => (
        <Typography
          key={generateUniqueId()}
          sx={{
            width: `${item.percentage}%`,
            backgroundColor: item.color,
            height: '8px',
            marginRight: '1px',
            ...(i === items.length - 1 && { marginRight: '0px' }),
            borderRadius: '0px',
            ...(i === 0 && item.percentage !== 100 && { borderRadius: '15px 0px 0px 15px' }),
            ...(i === 0 && item.percentage === 100 && { borderRadius: '15px' }),
            ...(i === items.length - 1 &&
              item.percentage !== 100 && { borderRadius: '0px 15px 15px 0px' }),
            ...(i === items.length - 1 && item.percentage === 100 && { borderRadius: '15px' }),
            ...(items.length === 1 && { borderRadius: '15px' }),
          }}
        >
          {''}
        </Typography>
      ))}
    </Stack>
  );
};
