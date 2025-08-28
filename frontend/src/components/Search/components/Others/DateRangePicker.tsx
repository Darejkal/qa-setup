import * as React from 'react';
import dayjs from 'dayjs';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { Grid } from '@mui/material';
import '../../assets/_dataTable.css';

interface DatePickerProps {
  maxDate?: dayjs.Dayjs;
  minDate?: dayjs.Dayjs;
  startDate: dayjs.Dayjs;
  endDate: dayjs.Dayjs;
  handleStartChange: (date: dayjs.Dayjs) => void;
  handleEndChange: (date: dayjs.Dayjs) => void;
}
export default function DateRangePicker(props: Readonly<DatePickerProps>) {
  const {
    maxDate = dayjs().toDate(),
    minDate = dayjs('1970-01-01').toDate(),
    startDate,
    endDate,
    handleEndChange,
    handleStartChange,
  } = props;

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item sx={{ display: 'flex', justifyContent: 'center' }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Grid item sx={{ mr: 1 }}>
              <DatePicker
                value={startDate}
                onChange={(date) => handleStartChange(dayjs(date))}
                className="custom-date-picker"
                format="YYYY-MM-DD"
                disableFuture
                defaultValue={dayjs()}
                minDate={minDate}
                maxDate={maxDate}
                label="Start date"
              />
            </Grid>
            <span style={{ display: 'flex', alignItems: 'center' }}>~</span>
            <Grid item sx={{ ml: 1 }}>
              <DatePicker
                value={endDate}
                onChange={(date) => handleEndChange(dayjs(date))}
                format="YYYY-MM-DD"
                disableFuture
                defaultValue={dayjs()}
                minDate={minDate}
                maxDate={maxDate}
                label="End date"
              />
            </Grid>
          </LocalizationProvider>
        </Grid>
      </Grid>
    </div>
  );
}
