import * as React from 'react';

import { Box, Grid, Button, TextField, IconButton, FormControl, Select, MenuItem, SelectChangeEvent } from '@mui/material';

import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import SearchIcon from '@mui/icons-material/Search';
import dayjs from 'dayjs';

import { combineText } from 'helpers/string';
import { intervalTime } from '../../Config';
import { apiRequest, ENDPOINTS } from '../../../../apis/apiSearch';

import CustomFilter from './CustomFilter';
import DateRangePicker from '../Others/DateRangePicker';
import { IDataFields, FilterProps } from '../../stores/ISearchState';

interface SearchFilterProps {
  dataFields?: IDataFields[];
  onQueryFilterChange: (updatedQueryFilter: FilterProps) => void;
  isTimeRange?: boolean;
}

export default function SearchFilterComponent(props: Readonly<SearchFilterProps>) {
  const [queryFilter, setQueryFilter] = React.useState<FilterProps>({
    quick_filter: '',
    filters: [],
  });
  const [isShowFilter, setIsShowFilter] = React.useState(false);
  const [key, setKey] = React.useState('');
  const [dateRange] = React.useState({
    start: dayjs(),
    end: dayjs(),
  });
  const keyPress = (e: any) => {
    if (e.keyCode === 13) {
      queryFilter.quick_filter = e.target.value as string;
      setQueryFilter({ ...queryFilter, quick_filter: e.target.value as string });
      props.onQueryFilterChange(queryFilter);
      if (e.target.value === '') {
        handleChangeKeyValue(e);
      }
    }
  };
  const handleChangeKeyValue = (e: any) => {
    setKey(e.target.value as string);
  };

  const handleApplyFilter = (item: any) => {
    queryFilter.filters.push(item);
    setIsShowFilter(false);

    const newFilters = queryFilter.filters.map((filter: any) => {
      return { text: `${filter.field} ${filter.operator} ${filter.value}`, id: filter.text };
    });

    if (newFilters.length > 0) {
      setListCurrentFilter(newFilters);
    }
    props.onQueryFilterChange(queryFilter);
  };
  const handleDeleteQuickFilter = () => {
    queryFilter.quick_filter = '';
    const updateQueryFilter = { ...queryFilter };
    setQueryFilter(updateQueryFilter);
    props.onQueryFilterChange(queryFilter);

    setKey('');
  };
  const [listCurrentFilter, setListCurrentFilter] = React.useState<any[]>([]);
  const handleDeleteItemFilter = (item: string) => {
    const filterIndex = listCurrentFilter.findIndex((filter) => filter.text === item);
    if (filterIndex !== -1) {
      setListCurrentFilter((prevState) => {
        const updatedList = [...prevState];
        updatedList.splice(filterIndex, 1);
        return updatedList;
      });
      if (filterIndex !== -1) {
        // Create a copy of queryFilter
        const updatedQueryFilter = { ...queryFilter };
        // Remove item from the copy of queryFilter.filters
        updatedQueryFilter.filters.splice(filterIndex, 1);
        // Pass the updated copy of queryFilter to setQueryFilter
        setQueryFilter(updatedQueryFilter);
        props.onQueryFilterChange(queryFilter);
      }
    }
  };
  const [selectedTime, setSelectedTime] = React.useState(intervalTime[0]);
  const handleChangeTime = (event: SelectChangeEvent) => {
    const option = intervalTime.find((item) => item.value === event.target.value);
    if (option) {
      setSelectedTime(option);
    }
  };
  const handleIntervalTime = async () => {
    const requestData = {
      interval: {
        time: selectedTime.value,
        unit: selectedTime.unit,
      },
    };
    const response = await apiRequest.post(`${ENDPOINTS.SEARCH.CONFIG_INTERVAL}`, requestData);

    if (response.status === 200 && response.data.code === 20000) {
      //
    }
  };

  return (
    <Box>
      <Grid>
        <Box display="flex" justifyContent="space-between">
          <Grid display="flex" justifyContent="start" flexWrap="wrap" sx={{ mb: 2, flex: 1 }} style={{ width: '100%' }}>
            <Button
              variant="contained"
              sx={{ height: 32 }}
              style={{ width: '15%' }}
              onClick={() => setIsShowFilter(!isShowFilter)}
            >
              Add Filters
            </Button>
            <TextField
              id="standard-bare"
              variant="outlined"
              placeholder="Search..."
              sx={{
                width: '83%',
                maxWidth: '100%',
                ml: 2,
              }}
              InputProps={{
                sx: { height: 32 },
                endAdornment: (
                  <IconButton>
                    {' '}
                    <SearchIcon />
                  </IconButton>
                ),
              }}
              value={key}
              onKeyDown={keyPress}
              onChange={handleChangeKeyValue}
            />
          </Grid>
        </Box>
        {props.dataFields && (
          <CustomFilter
            open={isShowFilter}
            title="Add Filter"
            onFilterChange={(item) => handleApplyFilter(item)}
            cancelButton={() => setIsShowFilter(false)}
            dataFields={props.dataFields}
          />
        )}
        <Box display="flex" sx={{ flexGrow: 1 }}>
          {(queryFilter.quick_filter || queryFilter.filters.length > 0) && (
            <Grid container spacing={2} display="flex" flexWrap="wrap" sx={{ mb: 2, flex: 1 }}>
              <Grid item xs="auto">
                <span className="common-title">Current Filters:</span>
              </Grid>

              <Grid item xs={10} sx={{ display: 'flex', flexDirection: 'column' }}>
                <Grid item sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                  {queryFilter.quick_filter && (
                    <span className="common-title_tag ">
                      Quick filter is{' '}
                      <span className="common-title__sub" style={{ paddingLeft: 4 }}>
                        {' '}
                        {queryFilter.quick_filter}
                      </span>
                      <span style={{ marginLeft: 4, cursor: 'pointer' }}>
                        <HighlightOffIcon style={{ color: '#e53935' }} onClick={handleDeleteQuickFilter} />
                      </span>
                    </span>
                  )}
                </Grid>
                <Grid item sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {listCurrentFilter.length > 0 &&
                    listCurrentFilter.map((item: any, index: number) => (
                      <span className="tag-filter" key={combineText('item', index)}>
                        {item.text}
                        <HighlightOffIcon
                          style={{ marginLeft: 4, color: '#e53935' }}
                          onClick={() => handleDeleteItemFilter(item.text)}
                        />
                      </span>
                    ))}
                </Grid>
              </Grid>
            </Grid>
          )}
        </Box>
        <Box
          display="flex"
          justifyContent="end"
          flexWrap="wrap"
          sx={{ display: 'flex', justifyContent: 'end', mb: 2, width: '100%', gap: 2 }}
        >
          {props.isTimeRange ? (
            <DateRangePicker
              startDate={dateRange?.start}
              endDate={dateRange?.end}
              handleEndChange={() => { }}
              handleStartChange={() => { }}
            />
          ) : (
            <Grid display="flex" item>
              <FormControl
                fullWidth
                sx={{ mr: 1 }}
                style={{ display: 'flex', flexDirection: 'row', gap: 10, alignItems: 'center' }}
              >
                <span style={{ fontWeight: '500', fontSize: 14 }}>Interval: </span>
                <Select value={selectedTime.value} onChange={handleChangeTime} style={{ height: 32, width: 300 }}>
                  {intervalTime.map((item: any) => (
                    <MenuItem key={item.id} value={item.value}>
                      {item.text}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}

          <Grid display="flex">
            <Button variant="contained" sx={{ width: 80, height: 32 }} onClick={handleIntervalTime}>
              Change
            </Button>
          </Grid>
          <Grid display="flex">
            <Button variant="outlined" sx={{ width: 80, height: 32 }}>
              Export
            </Button>
          </Grid>
        </Box>
      </Grid>
    </Box>
  );
}
