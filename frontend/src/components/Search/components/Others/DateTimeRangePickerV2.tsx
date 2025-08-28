import * as React from 'react';
import dayjs, { Dayjs } from 'dayjs';
import { Grid } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider, DateTimeField } from '@mui/x-date-pickers';

interface DateTimeRangePickerProps {
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  handleStartChange: (date: Dayjs) => void;
  handleEndChange: (date: Dayjs) => void;
  isCheckMinDate?: boolean;
}
export default function DateTimeRangePickerV2(props: Readonly<DateTimeRangePickerProps>) {
  const { isCheckMinDate, handleEndChange, handleStartChange, startDate, endDate } = props;
  const [minDateTime, setMinDateTime] = React.useState(dayjs());

  const getMinDate = () => {
    const now = dayjs();
    if (isCheckMinDate) {
      return now.subtract(3, 'months');
    }
    return now.subtract(1, 'year');
  };
  React.useEffect(() => {
    const minDate = getMinDate();
    setMinDateTime(minDate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCheckMinDate]);
  return (
    <Grid container spacing={2}>
      <Grid item sx={{ display: 'flex', justifyContent: 'center' }}>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Grid item sx={{ mr: 1 }}>
            <DateTimeField
              label="From"
              value={startDate !== null ? startDate : dayjs(new Date())}
              defaultValue={dayjs(new Date())}
              onChange={(date) => handleStartChange(dayjs(date))}
              format="DD-MM-YYYY hh:mm:ss A"
              disableFuture
              slotProps={{ textField: { size: 'small' } }}
              minDate={minDateTime}
            />
          </Grid>
          <span style={{ display: 'flex', alignItems: 'center' }}>~</span>
          <Grid item sx={{ ml: 1 }}>
            <DateTimeField
              label="To"
              value={endDate !== null ? endDate : dayjs(new Date())}
              defaultValue={dayjs(new Date())}
              onChange={(date) => handleEndChange(dayjs(date))}
              format="DD-MM-YYYY hh:mm:ss A"
              slotProps={{ textField: { size: 'small' } }}
              minDate={minDateTime}
            />
          </Grid>
        </LocalizationProvider>
      </Grid>
    </Grid>
  );
}
