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

export default function DateTimeFieldCustom(props) {
  const {
    handleChange,
    dateTimeValue,
    isDisabled,
    errDate,
    minDate,
    maxDate = new Date(),
    showTimeSelect = true,
    dateFormat = "yyyy-MM-dd HH:mm:ss"
  } = props;

  const dateProps = React.useMemo(() => {
    let tmpProps = {};
    if (minDate) {
      tmpProps = { ...tmpProps, minDate: minDate };
    }
    if (maxDate) {
      tmpProps = { ...tmpProps, maxDate: maxDate };
    }
    return tmpProps;
  }, [minDate, maxDate]);
  return (
    <DatePicker
      selected={dateTimeValue ? dateTimeValue.toDate() : dateTimeValue}
      onChange={(date) => {
        try {
          const parsedDate = dayjs(date).tz(tz);
          if (parsedDate.isValid()) {
            handleChange(parsedDate);
          }
        } catch (error) {
          console.error("Error parsing date with dayjs:", error);
        }
      }}
      timeInputLabel="Time:"
      dateFormat={dateFormat}
      placeholderText="Choose date with time"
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
