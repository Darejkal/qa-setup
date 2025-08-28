import * as React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Select,
  TextField,
  SelectChangeEvent,
  MenuItem,
  Grid,
  FormControl,
  Autocomplete,
  Chip,
} from '@mui/material';
import { useSelector } from 'react-redux';

import { combineText } from 'helpers/string';
import { operatorSelector } from '../../stores/search.selector';
import { ICondition } from '../../stores/ISearchState';
import { LIST_OPERATOR } from '../../Config';

interface DataFilter {
  id: number;
  text: string;
  value: string;
}

interface AboutDialogProps {
  open: boolean;
  title: string;
  onFilterChange: (filter: ICondition, oldFilter?: ICondition) => void;
  cancelButton: () => void;
  dataFields?: DataFilter[];
  width?: string | number;
  height?: string | number;
  propFilterQuery?: ICondition;
}
export default function CustomFilter(props: Readonly<AboutDialogProps>) {
  const { open, title, onFilterChange, cancelButton, width, height, propFilterQuery } = props;
  const [filterQuery, setFilterQuery] = React.useState<ICondition>({
    field: '',
    operator: 'equals',
    value: '',
  });

  const [inputType, setInputType] = React.useState('single');

  const handleFieldChange = (event: SelectChangeEvent) => {
    setFilterQuery({ ...filterQuery, field: event.target.value as string });
  };
  const handleOperatorChange = (event: SelectChangeEvent) => {
    setFilterQuery({ ...filterQuery, operator: event.target.value });
    const tmpValue = event.target.value;
    switch (tmpValue) {
      case 'equals':
      case 'notEquals':
      case 'lessThan':
      case 'greaterThan':
      case 'like':
      case 'notLike':
        setInputType('single');
        break;
      case 'between':
      case 'notBetween':
        setInputType('double');
        break;
      case 'in':
      case 'notIn':
        setInputType('group');
        break;
      default:
        setInputType('single');
        break;
    }
  };

  const handleValueChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilterQuery({
      ...filterQuery,
      value: event.target.value,
    });
  };

  const [chips, setChips] = React.useState<any[]>([]);
  const handleChangeGroupValue = (event: any) => {
    chips.push(event.target.value);
    const updateChips = [...chips];
    setChips(updateChips);
    setFilterQuery({ ...filterQuery, value: chips });
  };

  const handleFromValueChange = (event: any) => {
    const value = {
      from: event.target.value,
      to: filterQuery.value.to,
    };
    setFilterQuery({ ...filterQuery, value: value });
  };
  const handleToValueChange = (event: any) => {
    const value = {
      to: event.target.value,
      from: filterQuery.value.from,
    };
    setFilterQuery({ ...filterQuery, value: value });
  };
  const handleDeleteChip = (chip: any) => {
    setChips(chips.filter((c: any) => c.value !== chip.value));
  };
  const validate = (value: any) => {
    if (!value) {
      return false;
    }
    if (typeof value !== 'string') {
      return false;
    }
    return true;
  };
  const handleApplyClick = () => {
    if (!validate(filterQuery.field)) {
      //
    }
    if (!validate(filterQuery.operator)) {
      //
    }
    if (!validate(filterQuery.value)) {
      //
    }
    const filter = {
      field: filterQuery.field,
      operator: filterQuery.operator,
      value: filterQuery.value,
    };
    onFilterChange(filter, propFilterQuery);
  };

  const dataOperator = useSelector(operatorSelector);

  React.useEffect(() => {
    if (propFilterQuery) {
      setFilterQuery(propFilterQuery);
    }
  }, [propFilterQuery, dataOperator]);

  const renderInput = () => {
    switch (inputType) {
      case 'single':
        return (
          <Grid item xs={12} display="flex" justifyContent="space-between">
            <TextField
              sx={{ width: '100%' }}
              value={filterQuery?.value}
              onChange={handleValueChange}
              type="text"
              placeholder="Enter value"
              InputProps={{
                sx: { height: 32, width: '100%' },
              }}
            />
          </Grid>
        );
      case 'double':
        return (
          <Grid item xs={12} display="flex" justifyContent="space-between">
            <Grid item xs={6}>
              <TextField
                value={filterQuery.value.from}
                onChange={handleFromValueChange}
                type="text"
                placeholder="Enter value"
                InputProps={{
                  sx: { height: 32 },
                }}
              />
            </Grid>
            <span>To</span>
            <Grid item xs={6}>
              <TextField
                value={filterQuery.value.to}
                onChange={handleToValueChange}
                type="text"
                placeholder="Enter value"
                InputProps={{
                  sx: { height: 32 },
                }}
              />
            </Grid>
          </Grid>
        );
      case 'group':
        return (
          <Grid>
            <Autocomplete
              multiple
              id="value-input"
              options={chips}
              freeSolo
              value={chips}
              onChange={handleChangeGroupValue}
              renderTags={(value, getTagProps) =>
                value.map((option: any, index: any) => (
                  <Chip
                    variant="outlined"
                    label={`${option}`}
                    {...getTagProps({ index })}
                    key={combineText(option, index)}
                    onDelete={() => handleDeleteChip(option)}
                  />
                ))
              }
              renderInput={(params: any) => (
                <TextField
                  {...params}
                  variant="filled"
                  placeholder="Enter your value"
                  sx={{ width: '100%', minWidth: '50%', maxWidth: '100%', background: '#fff' }}
                />
              )}
            />
          </Grid>
        );
      default:
        return null;
    }
  };

  const onDialogClose = (_: any, reason: string) => {
    if (reason === 'backdropClick') return;
    cancelButton();
  };

  return (
    <div>
      <Dialog
        open={open}
        onClose={onDialogClose}
        sx={{
          '& .MuiDialog-container': {
            '& .MuiPaper-root': {
              width: '100%',
              maxWidth: width ?? 600, // Set your width here
              height: '100%',
              maxHeight: height ?? 270,
            },
          },
        }}
      >
        <DialogTitle>
          <span className="dialog-title">{title}</span>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={{ xs: 2, md: 3 }} columns={{ xs: 4, sm: 8, md: 12 }}>
            <Grid item xs={2} sm={8} md={8}>
              <FormControl fullWidth sx={{ mr: 1 }} style={{ display: 'flex' }} required>
                <strong>Field</strong>
                <Select
                  labelId="demo-multiple-name-label"
                  id="demo-multiple-name"
                  value={filterQuery.field}
                  onChange={handleFieldChange}
                  sx={{ width: '100%', height: 32 }}
                >
                  {props.dataFields?.map((item: any) => (
                    <MenuItem key={item.id} value={item.value} style={{ textTransform: 'capitalize' }}>
                      {item.text}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={2} sm={4} md={4}>
              <FormControl fullWidth sx={{ mr: 1 }} style={{ display: 'flex' }} required>
                <strong>Operator</strong>
                <Select value={filterQuery.operator} onChange={handleOperatorChange} sx={{ width: '100%', height: 32 }}>
                  <MenuItem value={LIST_OPERATOR.EQUALS}>{LIST_OPERATOR.EQUALS}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.DOES_NOT_EQUAL}>{LIST_OPERATOR.DOES_NOT_EQUAL}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.GREATER_THAN}>{LIST_OPERATOR.GREATER_THAN}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.GREATER_THAN_OR_EQUAL}>{LIST_OPERATOR.GREATER_THAN_OR_EQUAL}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.LESS_THAN}>{LIST_OPERATOR.LESS_THAN}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.LESS_THAN_OR_EQUAL}>{LIST_OPERATOR.LESS_THAN_OR_EQUAL}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.LIKE}>{LIST_OPERATOR.LIKE}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.BETWEEN}>{LIST_OPERATOR.BETWEEN}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.NOT_BETWEEN}>{LIST_OPERATOR.NOT_BETWEEN}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.IN}>{LIST_OPERATOR.IN}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.NOT_IN}>{LIST_OPERATOR.NOT_IN}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.START_WITH}>{LIST_OPERATOR.START_WITH}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.HAS}>{LIST_OPERATOR.HAS}</MenuItem>
                  <MenuItem value={LIST_OPERATOR.HAS_ALL}>{LIST_OPERATOR.HAS_ALL}</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Grid item xs={12} mt={1}>
            <FormControl fullWidth sx={{ mr: 1 }} style={{ display: 'flex' }} required>
              <strong>Value</strong>
              {renderInput()}
            </FormControl>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={cancelButton}>Cancel</Button>
          <Button onClick={handleApplyClick}>Apply</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
