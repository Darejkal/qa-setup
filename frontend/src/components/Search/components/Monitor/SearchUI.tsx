import * as React from 'react';
import {
  Box,
  Grid,
  Button,
  TextField,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  Popover,
  FormControl,
  Select,
  SelectChangeEvent,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import dayjs from 'dayjs';
import { CalendarIcon } from '@mui/x-date-pickers';
import { useSelector } from 'react-redux';

import { intervalTime, convertIntervalTime } from '../../Config';
import DateTimeRangePickerV2 from '../Others/DateTimeRangePickerV2';
import { IQuerySearch, IDataFields } from '../../stores/ISearchState';

import { historySearchSelector } from '../../stores/search.selector';
import CustomFilter from './CustomFilter';
import LayoutSearchQuery from './LayoutSearchQuery';
import '../../assets/search_UI.css';

interface SearchFilterProps {
  dataFields?: IDataFields[];
  onQueryFilterChange: (updatedQueryFilter: IQuerySearch, type: string) => void;
}
export default function SearchUi(props: Readonly<SearchFilterProps>) {
  const [anchorElHistory, setAnchorElHistory] = React.useState<null | HTMLElement>(null);
  const isListHistoryVisible = Boolean(anchorElHistory);
  const [anchorElSelectTime, setAnchorElSelectTime] = React.useState<null | HTMLElement>(null);
  const [isCheckDate, setIsCheckDate] = React.useState(false);
  const [queryFilter, setQueryFilter] = React.useState<IQuerySearch>({
    quick_filter: '',
    filters: [],
    interval: '',
    from: null,
    to: null,
    name: '',
    hotdataonly: null,
    check_is_interval: false,
  });
  const [isShowFilter, setIsShowFilter] = React.useState(false);
  const handleHistoryList = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorElHistory(event.currentTarget);
  };
  const handleSelectTime = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorElSelectTime(event.currentTarget);
  };
  const handleCloseHistory = () => {
    setAnchorElHistory(null);
  };
  const handleCloseSelectTime = () => {
    setAnchorElSelectTime(null);
  };
  const [selectedRecent, setSelectedRecentTime] = React.useState(intervalTime[0]);
  const [selectedTimeToSearch, setSelectedTimeToSearch] = React.useState('');
  const [isDateTimeValue, setDateTimeValue] = React.useState(false);
  const handleChangeRecentTime = (event: SelectChangeEvent) => {
    const option = intervalTime.find((item) => item.value === event.target.value);
    if (option) {
      setSelectedRecentTime(option);
      setSelectedTimeToSearch(option.text);
      queryFilter.interval = convertIntervalTime(option.value, option.unit);
      queryFilter.check_is_interval = true;
      queryFilter.from = null;
      queryFilter.to = null;
    }
    setAnchorElSelectTime(null);
    setDateTimeValue(true);
    handleClickSearch();
  };
  const openSelectTime = Boolean(anchorElSelectTime);
  const idSelectTime = openSelectTime ? 'simple-popover' : undefined;
  const [historyKey, setHistoryKey] = React.useState('');
  const handleChangeKeyValue = (e: any) => {
    setHistoryKey(e.target.value as string);
  };
  const keyPress = (e: any) => {
    if (e.keyCode === 13) {
      //
    }
  };
  const [dateRange, setDateRange] = React.useState({
    from: dayjs(new Date()),
    to: dayjs(new Date()),
  });
  const handleStartChange = (date: any) => {
    const updateFrom = dayjs(date);
    const updateDateRange = { ...dateRange, from: updateFrom };
    setDateRange(updateDateRange);
  };
  const handleEndChange = (date: any) => {
    const updateTo = dayjs(date);
    const updateDateRange = { ...dateRange, to: updateTo };
    setDateRange(updateDateRange);
  };

  const handleDateTimeChange = () => {
    const format = 'DD-MM-YY hh:mm A';
    const tmpSelectTimeToSearch = `${dayjs(dateRange.from).format(format)} ~ ${dayjs(dateRange.to).format(format)}`;
    setSelectedTimeToSearch(tmpSelectTimeToSearch);
    setAnchorElSelectTime(null);
    setDateTimeValue(true);
    queryFilter.interval = '';
    queryFilter.check_is_interval = false;
    queryFilter.from = dateRange.from;
    queryFilter.to = dateRange.to;
    handleClickSearch();
  };
  const [listCurrentFilter, setListCurrentFilter] = React.useState<any[]>([]);
  const handleOnFilterChange = (filter: any) => {
    queryFilter.filters.push(filter);
    listCurrentFilter.push(filter);
    const updateListCurFilter = [...listCurrentFilter];
    setListCurrentFilter(updateListCurFilter);

    setIsShowFilter(false);
  };
  const handleChangeFilter = (items: any) => {
    queryFilter.filters = items;
    const updateQueryFilter = { ...queryFilter };
    setQueryFilter(updateQueryFilter);
    setListCurrentFilter(queryFilter.filters);
  };
  const handleClickHistory = async (item: any) => {
    setAnchorElHistory(null);
    const updateCheckIsInterval = item.check_is_interval;
    const updateFilter = item.conditions;
    const updateInterval = item.interval;
    const updateForm = item.from;
    const updateTo = item.to;
    const updateHotDataOnly = item.hotdataonly;
    const tmpConditions = item.conditions;
    setListCurrentFilter(tmpConditions);
    setIsShowFilter(false);
    const updateQueryFilter = {
      ...queryFilter,
      check_is_interval: updateCheckIsInterval,
      filters: updateFilter,
      interval: updateInterval,
      from: updateForm,
      to: updateTo,
      hotdataonly: updateHotDataOnly,
    };
    setQueryFilter(updateQueryFilter);
  };
  const [isOpenPopupQuerySearch, setIsOpenPopupQuerySearch] = React.useState(false);
  const handleQuerySearchName = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const updateName = event.target.value as string;
    const updateQueryFilter = { ...queryFilter, name: updateName };
    setQueryFilter(updateQueryFilter);
  };
  const handleClickSave = () => {
    createQuerySearch(queryFilter, 'save');
    setIsOpenPopupQuerySearch(false);
  };

  const createQuerySearch = (updateFilterSearch: IQuerySearch, type: string) => {
    props.onQueryFilterChange(updateFilterSearch, type);
  };
  const handleClickSearch = () => {
    createQuerySearch(queryFilter, 'search');
  };
  const historySearchData = useSelector(historySearchSelector);

  const handleCheckSearchHotData = () => {
    queryFilter.hotdataonly = 1;
    setIsCheckDate(!isCheckDate);
  };
  const handleClearAllQuerySearch = () => {
    setListCurrentFilter([]);
    const updateQueryFilter = {
      ...queryFilter,
      filters: [],
      from: null,
      to: null,
    };
    setQueryFilter(updateQueryFilter);
    createQuerySearch(queryFilter, '');
  };
  React.useEffect(() => { }, [listCurrentFilter]);
  const onDialogClose = (_: any, reason: string) => {
    if (reason === 'backdropClick') return;
    setIsOpenPopupQuerySearch(false);
  };
  return (
    <Box display="flex" flexDirection="column" className="search-ui">
      <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
        <Tooltip title="Show the history of queries">
          <Button className="search-ui__button" id="history-button" onClick={handleHistoryList}>
            <ManageSearchIcon style={{ color: '#006bb4' }} />
            <KeyboardArrowDownIcon style={{ color: '#006bb4' }} />
          </Button>
        </Tooltip>
        <Menu
          open={isListHistoryVisible}
          anchorEl={anchorElHistory}
          onClose={handleCloseHistory}
          MenuListProps={{
            'aria-labelledby': 'history-button',
          }}
        >
          <MenuItem>
            <TextField
              id="search-input"
              variant="outlined"
              placeholder="Search"
              InputProps={{
                sx: { height: 32, padding: 0 },
                startAdornment: (
                  <IconButton>
                    {' '}
                    <SearchIcon style={{ color: '#006BB4' }} />
                  </IconButton>
                ),
              }}
              value={historyKey}
              onKeyDown={keyPress}
              onChange={handleChangeKeyValue}
            />
          </MenuItem>
          {historySearchData &&
            historySearchData.length > 0 &&
            historySearchData.map((item: any) => (
              <MenuItem key={item.id} value={item.name} onClick={() => handleClickHistory(item)}>
                {item.name}
              </MenuItem>
            ))}
        </Menu>
        <TextField
          id="standard-bare"
          variant="outlined"
          placeholder="Type your text..."
          className="search-ui__text-field"
          sx={{
            width: isDateTimeValue ? '45%' : '70%',
            maxWidth: '100%',
          }}
          InputProps={{
            sx: { height: 36, borderRadius: 0, padding: 0 },
            endAdornment: (
              <IconButton>
                {' '}
                <SearchIcon style={{ color: '#006bb4' }} />
              </IconButton>
            ),
          }}
        />
        <Button aria-describedby={idSelectTime} className="search-ui__button" sx={{ ml: 1 }} onClick={handleSelectTime}>
          <CalendarIcon style={{ color: '#006bb4' }} />
          <KeyboardArrowDownIcon style={{ color: '#006bb4' }} />
        </Button>
        <Popover
          id={idSelectTime}
          open={openSelectTime}
          anchorEl={anchorElSelectTime}
          onClose={handleCloseSelectTime}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          className="custom-popover"
        >
          <Box className="custom-select-time" p={2}>
            <Grid item xs={12}>
              <Grid item xs={12} className="header">
                <span>Select Time</span>
              </Grid>
              <Grid item xs={12} className="content" style={{ paddingTop: '12px' }}>
                <span className="text">Recent</span>
                <Grid display="flex" item pt={1}>
                  <FormControl
                    fullWidth
                    sx={{ width: '100%' }}
                    style={{ display: 'flex', flexDirection: 'row', gap: 10, alignItems: 'center' }}
                  >
                    <Select value={selectedRecent.value} onChange={handleChangeRecentTime} style={{ height: 32, width: '100%' }}>
                      {intervalTime.map((item: any) => (
                        <MenuItem key={item.id} value={item.value}>
                          {item.text}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <Grid item xs={12} className="content no-border-bt ">
                <span className="text">Specific Interval</span>
                <Grid item pt={1} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <DateTimeRangePickerV2
                    isCheckMinDate={isCheckDate}
                    handleEndChange={handleEndChange}
                    handleStartChange={handleStartChange}
                    startDate={dayjs(dateRange.from)}
                    endDate={dayjs(dateRange.to)}
                  />

                  <Button variant="outlined" onClick={handleDateTimeChange}>
                    Apply
                  </Button>
                </Grid>
                <Grid>
                  <FormControlLabel
                    control={<Checkbox className="text" onChange={handleCheckSearchHotData} />}
                    label="Search in the last 3 months"
                  />
                </Grid>
              </Grid>
            </Grid>
          </Box>
        </Popover>
        <TextField
          id="standard-bare"
          variant="outlined"
          placeholder="Select Time..."
          value={selectedTimeToSearch}
          className="search-ui__text-field"
          sx={{
            width: isDateTimeValue ? '55%' : '30%',
            maxWidth: '100%',
          }}
          InputProps={{
            readOnly: true,
            sx: { height: 36, borderRadius: 0, padding: 0 },
          }}
        />
      </Grid>
      <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'start', width: '100%' }}>
        <Grid
          item
          sx={{ display: 'flex', alignItems: 'center', style: { fontSize: 14, cursor: 'pointer' }, mt: 1, mb: 1 }}
          onClick={() => setIsShowFilter(!isShowFilter)}
        >
          <Button disableElevation>
            <AddIcon style={{ color: '#006bb4', width: 16 }} />
            <span style={{ fontSize: 14, textTransform: 'capitalize' }}>Add Filter</span>
          </Button>
        </Grid>
      </Grid>
      <CustomFilter
        open={isShowFilter}
        title="Add Filter"
        onFilterChange={handleOnFilterChange}
        cancelButton={() => setIsShowFilter(false)}
        dataFields={props.dataFields}
      />
      {listCurrentFilter.length > 0 && (
        <Grid item xs={12}>
          <LayoutSearchQuery
            handleSaveQuerySearch={() => setIsOpenPopupQuerySearch(true)}
            queriesItem={listCurrentFilter}
            dataFields={props.dataFields}
            handleClickSearch={handleClickSearch}
            handleClearAll={handleClearAllQuerySearch}
            handleOnChangeFilter={handleChangeFilter}
          />
        </Grid>
      )}
      <Dialog
        open={isOpenPopupQuerySearch}
        onClose={onDialogClose}
        aria-label="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        sx={{
          '& .MuiDialog-container': {
            '& .MuiPaper-root': {
              width: '100%',
              maxWidth: 500, // Set your width here
              height: 'auto',
              maxHeight: '100%',
            },
          },
        }}
      >
        <DialogTitle id="alert-dialog-title" sx={{ fontSize: 18, fontWeight: 'bold' }}>
          Save Query Search
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={() => setIsOpenPopupQuerySearch(false)}
          sx={{ position: 'absolute', right: 8, top: 8, color: 'black' }}
        >
          <CloseIcon />
        </IconButton>
        <DialogContent>
          <strong>Name</strong>
          <TextField
            id="standard-bare"
            variant="outlined"
            placeholder="Please type the search query name..."
            className="search-ui__text-field"
            sx={{
              width: '100%',
              maxWidth: '100%',
              my: 1,
            }}
            InputProps={{
              sx: { height: 36, borderRadius: 0, padding: 0 },
            }}
            onChange={handleQuerySearchName}
          />
          <Grid item sx={{ fontStyle: 'italic', color: '#69707D', fontSize: 12 }}>
            <span>Save query text and filters that you want to use again.</span>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { }}>Cancel</Button>
          <Button onClick={handleClickSave}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
