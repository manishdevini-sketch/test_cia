import type { StoryObj } from '@storybook/react';
import { Box, Stack, Typography, useTheme } from '@mui/material';
import TextFieldAction from 'src/stories/components/TextFieldAction/TextFieldAction';
import newPalette from 'src/theme/newPalette';

const meta = {
  title: 'Palette',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof TextFieldAction>;

export const Example: Story = {
  args: {},
  render: () => {
    const theme = useTheme();
    return (
      <Stack>
        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Basics</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            <Stack direction="column" sx={{ padding: theme.spacing(2) }}>
              <Box
                sx={{
                  backgroundColor: newPalette.light.common.black,
                  width: '50px',
                  height: '50px',
                  border: 'black solid 1px',
                }}
              />
              <Typography variant="body2">Black</Typography>
              <Typography variant="body2">{newPalette.light.common.black}</Typography>
            </Stack>
            <Stack direction="column" sx={{ padding: theme.spacing(2) }}>
              <Box
                sx={{
                  backgroundColor: newPalette.light.common.white,
                  width: '50px',
                  height: '50px',
                  border: 'black solid 1px',
                }}
              />
              <Typography variant="body2">White</Typography>
              <Typography variant="body2">{newPalette.light.common.white}</Typography>
            </Stack>
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Primary Colors</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            <Stack direction="column" sx={{ padding: theme.spacing(2) }}>
              <Box
                sx={{
                  backgroundColor: theme.newPalette.primary.main,
                  width: '50px',
                  height: '50px',
                  border: 'black solid 1px',
                }}
              />
              <Typography variant="body2">Primary</Typography>
              <Typography variant="body2">{theme.newPalette.primary.main}</Typography>
            </Stack>
            <Stack direction="column" sx={{ padding: theme.spacing(2) }}>
              <Box
                sx={{
                  backgroundColor: theme.newPalette.secondary.main,
                  width: '50px',
                  height: '50px',
                  border: 'black solid 1px',
                }}
              />
              <Typography variant="body2">Secondary</Typography>
              <Typography variant="body2">{theme.newPalette.secondary.main}</Typography>
            </Stack>
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Surface</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.surface).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Strokes</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.stroke).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Neutrals</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.neutrals).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Blue</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.blue).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Grape</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.grape).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Purple</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.purple).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Teal</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.teal).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Success</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.success).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Warning - Yellow</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.warning.yellow).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Warning - Orange</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.warning.orange).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Alert</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            {Object.entries(theme.newPalette.alert).map(([key, value]) => (
              <Stack direction="column" sx={{ padding: theme.spacing(2) }} key={key}>
                <Box
                  sx={{
                    backgroundColor: value,
                    width: '50px',
                    height: '50px',
                    border: 'black solid 1px',
                  }}
                />
                <Typography variant="body2">{key}</Typography>
                <Typography variant="body2">{value}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Box sx={{ paddingBottom: 3 }}>
          <Typography variant="h6">Recommendations</Typography>
          <Stack direction="row" sx={{ backgroundColor: theme.newPalette.neutrals[90] }}>
            <Stack direction="column" sx={{ padding: theme.spacing(2) }}>
              <Box
                sx={{
                  backgroundColor: theme.newPalette.purple[60],
                  width: '50px',
                  height: '50px',
                  border: 'black solid 1px',
                }}
              />
              <Typography variant="body2">Purple[60]</Typography>
              <Typography variant="body2">{theme.newPalette.purple[60]}</Typography>
            </Stack>
            <Stack direction="column" sx={{ padding: theme.spacing(2) }}>
              <Box
                sx={{
                  backgroundColor: theme.newPalette.teal[60],
                  width: '50px',
                  height: '50px',
                  border: 'black solid 1px',
                }}
              />
              <Typography variant="body2">Teal[60]</Typography>
              <Typography variant="body2">{theme.newPalette.teal[60]}</Typography>
            </Stack>
          </Stack>
        </Box>
      </Stack>
    );
  },
};
