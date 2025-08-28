import * as React from 'react';

import { Box, Grid, styled, Paper, Tooltip, Button, FormControlLabel, Checkbox } from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import { combineText } from 'helpers/string';
import { ICondition, IQuerySearchItem, IDataFields } from '../../stores/ISearchState';
import CustomFilter from './CustomFilter';
import '../../assets/search_UI.css';
import { TextButton } from 'helpers/textButton';

interface LayoutSearchQueryProps {
  queriesItem: IQuerySearchItem[];
  handleSaveQuerySearch: () => void;
  handleClickSearch: () => void;
  handleClearAll: () => void;
  handleOnChangeFilter: (updateFilter: { operator: string; value: any; field: string }[]) => void;
  dataFields?: IDataFields[];
}

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fbfcfd',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  border: '1px solid #fbfcfd',
  textAlign: 'center',
  alignItems: 'center',
  justifyContent: 'center',
  display: 'flex',
  color: '#60626b',
  cursor: 'pointer',
  ':hover': { textDecoration: 'underline' },
}));
export default function LayoutSearchQuery(props: Readonly<LayoutSearchQueryProps>) {
  const {
    queriesItem,
    handleSaveQuerySearch,
    handleClickSearch,
    handleClearAll,
    handleOnChangeFilter,
    dataFields,
  } = props;
  const [isOpenEditQueryItem, setIsOpenEditQueryItem] = React.useState(false);

  const convertCondition = (object: { field: string; operator: string; value: any }) => {
    const { field, operator, value } = object;
    const tmpTypeOfValue = Array.isArray(value) ? Array.isArray(value) : typeof value;

    let tmpText = '';
    switch (tmpTypeOfValue) {
      case 'string':
        tmpText = `${field} ${operator}  ${value}`;
        break;
      case 'object':
        if (Object.keys(value).length === 2) {
          const { from, to } = value;
          tmpText = `${field} ${operator}  from: ${from} to: ${to} `;
        }
        break;
      case true:
        {
          const arr = value.join();
          tmpText = `${field} ${operator} ${arr}`;
        }
        break;
      default:
        break;
    }
    return tmpText;
  };
  const [propsFilter, setPropsFilter] = React.useState<ICondition>({ field: '', operator: '', value: null });
  const handleClickItem = (item: any) => {
    setPropsFilter(item);
    setIsOpenEditQueryItem(true);
  };
  const onFilterChange = (item: any, oldFilter: any) => {
    setIsOpenEditQueryItem(false);
    const index = queriesItem.indexOf(oldFilter);
    if (index !== -1) {
      queriesItem.splice(index, 1, item);
    }
    handleOnChangeFilter(queriesItem);
  };
  const handleDeleteItem = (item: any) => {
    const index = queriesItem.indexOf(item);
    if (index !== -1) {
      queriesItem.splice(index, 1);
    }
    handleOnChangeFilter(queriesItem);
  };
  React.useEffect(() => { }, [queriesItem]);
  return (
    <Box sx={{ flexGrow: 1 }} className="box-query">
      <Grid container spacing={2}>
        {queriesItem.length > 0 &&
          queriesItem.map((item: any, index) => (
            <Grid item key={combineText('queriesItem', index)}>
              <Item>
                <TextButton onClick={() => handleClickItem(item)}>{convertCondition(item)}</TextButton>
                <Tooltip title="Delete" onClick={() => handleDeleteItem(item)}>
                  <ClearIcon sx={{ color: '#60626b', fontSize: 14, ml: 1 }} />
                </Tooltip>
              </Item>
            </Grid>
          ))}
      </Grid>
      <Grid item xs={12} className="text-note" pt={1}>
        <span>Note: </span>
        <span>The maximum number of filters allowed for a search is 10</span>
      </Grid>
      <Grid item sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Grid>
          <FormControlLabel control={<Checkbox className="text" onClick={handleSaveQuerySearch} />} label="Save Search" />
        </Grid>
        <Grid>
          <Button variant="outlined" size="small" sx={{ marginRight: 1 }} onClick={handleClickSearch}>
            Search
          </Button>
          <Button variant="outlined" size="small" onClick={handleClearAll}>
            Clear All
          </Button>
        </Grid>
      </Grid>
      <CustomFilter
        open={isOpenEditQueryItem}
        title="Edit Filter"
        onFilterChange={onFilterChange}
        cancelButton={() => setIsOpenEditQueryItem(!isOpenEditQueryItem)}
        dataFields={dataFields}
        propFilterQuery={propsFilter}
      />
    </Box>
  );
}
