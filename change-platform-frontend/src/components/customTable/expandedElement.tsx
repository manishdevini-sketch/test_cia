// components
import AddAttributesList from 'src/components/customTable/addAttributesList';

// types
import { CommonStateProps } from 'src/@types/tableData';

export type TExpandedElement = 'none' | 'addAttributes';

interface ExpandedElementProps<StateProps extends CommonStateProps> {
  item: TExpandedElement;
  setItem: (item: TExpandedElement) => void;
  handleCheckboxClick: (columnName: string) => void;
  state: StateProps;
}

export default function ExpandedElement<StateProps extends CommonStateProps>({
  item,
  setItem,
  handleCheckboxClick,
  state,
}: ExpandedElementProps<StateProps>) {
  const handleButtonClick = () => {
    setItem('none');
  };

  const { id, ...functionalColumnNames } = Object.fromEntries(
    Object.entries(state.allCleanColumnNamesMapping).filter(([key]) =>
      state.selectableColumns.includes(key)
    )
  );
  switch (item) {
    case 'addAttributes':
      return (
        <div
          style={{
            position: 'relative',
          }}
        >
          <AddAttributesList
            checked={state.activeColumns.filter((col) => col !== 'id')}
            nameMapping={functionalColumnNames}
            title="Choose your attributes"
            handleButtonClick={handleButtonClick}
            handleCheckboxClick={handleCheckboxClick}
            numColumns={6}
          />
        </div>
      );

    default:
      return <div>{item}</div>;
  }
}
