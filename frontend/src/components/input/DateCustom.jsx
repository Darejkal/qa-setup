import * as React from "react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { getTimezone } from "helpers/timezone";
import DatePicker from "react-datepicker";
import clsx from "clsx";

dayjs.extend(utc);
dayjs.extend(timezone);

const tz = getTimezone();

export default function DateFieldCustom(props) {
  const {
    handleChange,
    dateValue,
    isDisabled,
    errDate,
    minDate,
    maxDate,
    showTimeSelect,
    dateFormat = "yyyy-MM-dd"
  } = props;

 
  const handleOnChange = (date) => {
    const dayjsDate = dayjs(date).tz(tz); 
    handleChange(dayjsDate); 
  };

  const dateProps = React.useMemo(() => {
    let tmpProps = {};
    if (minDate) {
      tmpProps = { ...tmpProps, minDate: minDate.toDate() }; 
    }
    if (maxDate) {
      tmpProps = { ...tmpProps, maxDate: maxDate.toDate() };
    }
    return tmpProps;
  }, [minDate, maxDate]);

  return (
    <DatePicker
      selected={dateValue ? dateValue.toDate() : null}
      onChange={handleOnChange}
      dateFormat={dateFormat}
      placeholderText="Choose date"
      showTimeSelect={showTimeSelect}
      peekNextMonth
      showMonthDropdown
      showYearDropdown
      timeIntervals={10}
      disabled={isDisabled}
      dropdownMode="select"
      className={clsx(errDate && "red-border")}
      {...dateProps}
    />
  );
}
