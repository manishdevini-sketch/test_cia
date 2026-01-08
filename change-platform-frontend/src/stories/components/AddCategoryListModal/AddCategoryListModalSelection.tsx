'use client';

// react
import {
  ChangeEvent,
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

// mui
import {
  Box,
  FormControlLabel,
  FormGroup,
  List,
  ListItem,
  Stack,
  SxProps,
  Theme,
  Typography,
  styled,
  useTheme,
} from '@mui/material';

// types
import { FormError, ModalForm } from '@/stories/components/AddCategoryListModal/types';

// components
import { OutlinedButton } from '@/stories/components/Button';
import { Notification, NotificationAlert, SIZES } from '@/stories/components/Notification';
import CheckboxItem from '@/stories/components/SingleFilterDropdown/CheckboxItem';
import { Search } from '@/stories/components/Search/Search';
import { Item } from '@/stories/components/SingleFilterDropdown/SingleFilterDropdown';
import { FlattenedData } from 'src/stories/components/AddCategoryListModal/utils';
import { Tooltip } from '@/stories/components/Tooltip';

// utils
import applySort from 'src/utils/applySort';

// static
import { buttonTitle, noMatchMessage } from 'src/_cmp_static';
import { Filter } from '@/stories/components/AddCategoryListModal/AddCategoryListModalFilters';

export interface Option extends FlattenedData {}

interface AddCategoryListModalSelectionProps {
  title: string;
  keyName: string;
  options: Option[];
  selected: Array<string>;
  errors: FormError;
  setForm: Dispatch<SetStateAction<ModalForm>>;
  setErrors: Dispatch<SetStateAction<FormError>>;
  sx?: SxProps;
  filters?: Filter[] | null;
  matchMessage?: string;
  resetForm?: () => void;
}

const StyledStack = styled(Stack)(({ theme }) => ({
  color: theme.newPalette.neutrals[20],
  padding: theme.spacing(3),
  borderRadius: theme.spacing(2),
  backgroundColor: theme.newPalette.common.white,
  flex: 'auto',
  width: '100%',
}));

const StyledButton = styled(OutlinedButton)(({ theme }) => ({
  border: 'none',
  '&:hover': {
    background: 'none',
    color: theme.newPalette.neutrals[20],
    border: 'none',
  },
  ...theme.newTypography.label.medium,
}));

const ScrollableList = styled(List)(({ theme }) => ({
  overflowY: 'auto',
  height: theme.spacing(38.375),
  '&::-webkit-scrollbar': {
    width: '8px',
  },
  '&::-webkit-scrollbar-thumb': {
    // TODO: Changed the palette to newPalette if the color is existing in newPalette.
    backgroundColor: theme.palette.grey[375],
    borderRadius: '4px',
  },
}));

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.body.regular.s,
}));

function CheckboxWithConditionalTooltip({
  option,
  item,
  onHandleChange,
  isSelected,
  theme,
}: {
  option: Option;
  item: Item;
  onHandleChange: (item: Item) => void;
  isSelected: boolean;
  theme: Theme;
}) {
  const [isOverflow, setIsOverflow] = useState(false);
  const labelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkOverflow = () => {
      const el = labelRef.current;
      if (el) {
        setIsOverflow(el.offsetHeight < el.scrollHeight);
      }
    };

    checkOverflow();

    // event listener for dynamic resizing happens
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [option.name]);

  const label = (
    <Typography
      ref={labelRef}
      sx={{
        ...theme.newTypography.body.regular.s,
        color: theme.newPalette.texts[35],
        display: '-webkit-box',
        WebkitLineClamp: 1,
        lineClamp: 1,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        wordBreak: 'break-all',
      }}
    >
      {option.name.includes(' -> ') ? option.name.split(' -> ').pop() : option.name}
    </Typography>
  );

  return (
    <Tooltip
      title={option.name}
      filteredPlacement="top-end"
      arrow
      size="small"
      disableHoverListener={!isOverflow}
    >
      <FormControlLabel
        control={<CheckboxItem item={item} onChange={onHandleChange} />}
        label={label}
        checked={isSelected}
      />
    </Tooltip>
  );
}

const AddCategoryListModalSelection = ({
  title,
  keyName,
  options,
  selected,
  errors,
  setForm,
  setErrors,
  sx,
  filters,
  matchMessage,
  resetForm,
}: AddCategoryListModalSelectionProps) => {
  const searchRef = useRef<HTMLInputElement>(null);
  const [filteredList, setFilteredList] = useState<Option[]>([]);
  const [searchValue, setSearchValue] = useState<boolean>(false);

  const [noMatchesMessageVisible, setNoMatchesMessageVisible] = useState(false);

  const theme = useTheme();

  useEffect(() => {
    let newOptions = options;
    // apply search again
    if (searchRef.current !== null) {
      newOptions =
        searchRef.current.value !== ''
          ? options.filter((option) =>
              (searchRef.current?.value.toLowerCase() ?? '')
                .split(' ')
                .some((word) => option.name.toLowerCase().includes(word))
            )
          : options;
      setNoMatchesMessageVisible(newOptions.length === 0);
    }
    setFilteredList(applySort(newOptions, 'name', 'asc'));
  }, [options, filteredList]);

  const handleOnSearch = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const filteredSelection =
        event.target.value !== ''
          ? options.filter((option) =>
              (event.target.value.toLowerCase().trim() ?? '')
                .split(' ')
                .some((word) => option.name.toLowerCase().includes(word))
            )
          : options;
      setNoMatchesMessageVisible(filteredSelection.length === 0);
      setFilteredList(applySort(filteredSelection, 'name', 'asc'));
    },
    [options]
  );

  const selectAll = useCallback(() => {
    const newSelected = Array.from(new Set([...selected, ...filteredList.map((elem) => elem.id)]));
    setForm((prevVal) => ({ ...prevVal, [keyName]: newSelected }));
    setErrors((prevErrors) => ({ ...prevErrors, [keyName]: undefined }));
  }, [selected, filteredList, setForm, setErrors]);

  const deselectAll = useCallback(() => {
    const newSelected = selected.filter(
      (selectedId) => !filteredList.map((item) => item.id).includes(selectedId)
    );
    setForm((prevVal) => ({ ...prevVal, [keyName]: newSelected }));
    setErrors((prevErrors) => ({ ...prevErrors, [keyName]: undefined }));
  }, [selected, filteredList, setForm, setErrors]);

  const onHandleChange = (item: Item) => {
    let newSelected;
    if (selected.includes(item.id)) {
      newSelected = selected.filter((elem) => elem !== item.id);
    } else {
      newSelected = [...selected, item.id];
    }

    setForm((prevVal) => ({ ...prevVal, [keyName]: newSelected }));
    setErrors((prevErrors) => ({ ...prevErrors, [keyName]: undefined }));
  };

  const allSelected =
    // current displayed list is empty, or
    filteredList.length === 0 ||
    // there is no unchecked element in the currently displayed list
    filteredList.every((element) => selected.includes(element.id));
  const noneSelected =
    selected.length === 0 || !filteredList.some((element) => selected.includes(element.id));

  return (
    <StyledStack sx={{ ...sx, maxHeight: '40vh' }} direction="column" rowGap={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography sx={{ ...theme.newTypography.title.h5 }}>{title}</Typography>
        <Stack direction="row" alignItems="center" columnGap={1}>
          <StyledButton
            icon="ri:check-double-fill"
            size="small"
            onClick={selectAll}
            disabled={allSelected}
          >
            {buttonTitle.selectAll}
          </StyledButton>
          <StyledButton
            icon="ic:outline-remove-done"
            size="small"
            onClick={deselectAll}
            disabled={noneSelected}
          >
            {buttonTitle.deselectAll}
          </StyledButton>
        </Stack>
      </Stack>
      <Box width={'100%'}>
        <Search
          queryRef={searchRef}
          onChange={(event) => {
            handleOnSearch(event);
            setSearchValue(event.target.value.trim() !== '');
          }}
          resetForm={resetForm}
          searchBoxWidth={'100%'}
        />
      </Box>
      {keyName in errors && errors[keyName] && (
        <Notification
          title={errors[keyName] ?? ''}
          state={NotificationAlert.ALERT}
          size={SIZES.SMALL}
          customScreenWidth="100%"
          sx={{
            width: '100%',
          }}
        />
      )}

      <ScrollableList sx={{ p: 0 }}>
        {filters === null && filteredList.length === 0 && !searchValue ? (
          <Stack
            direction="column"
            sx={{ padding: theme.spacing(0.25, 1.5), color: theme.newPalette.texts[35] }}
          >
            <StyledTypography>{matchMessage}</StyledTypography>
          </Stack>
        ) : noMatchesMessageVisible && filteredList.length === 0 ? (
          <Stack
            direction="column"
            sx={{ padding: theme.spacing(0.25, 1.5), color: theme.newPalette.texts[35] }}
          >
            <StyledTypography>{noMatchMessage?.keywordMessage}</StyledTypography>
            <StyledTypography>{noMatchMessage?.tryAgainMessage}</StyledTypography>
          </Stack>
        ) : (
          <FormGroup>
            <Stack gap={0.25}>
              {filteredList.map((option) => {
                const isSelected = selected.includes(option.id);
                const item = {
                  id: option.id,
                  name: option.name,
                  selected: isSelected,
                } as Item;

                return (
                  <ListItem
                    key={`${option.id}-${isSelected}`}
                    sx={{
                      paddingBottom: theme.spacing(0.5),
                      paddingTop: theme.spacing(0.5),
                    }}
                  >
                    <CheckboxWithConditionalTooltip
                      item={item}
                      option={option}
                      onHandleChange={onHandleChange}
                      isSelected={isSelected}
                      theme={theme}
                    />
                  </ListItem>
                );
              })}
            </Stack>
          </FormGroup>
        )}
      </ScrollableList>
    </StyledStack>
  );
};

export default AddCategoryListModalSelection;
