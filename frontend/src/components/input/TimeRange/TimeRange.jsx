import React, { useState } from "react";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { FORMAT_TIME } from "configs";
import { getTimezone } from "helpers/timezone";
import { convertTimestampToReadable } from "helpers/timeConvert";
import {
  intervalTime,
  convertTextToTime,
  validateDateTime,
} from "../../Search/Config";
import {
  InputGroup,
  Button,
  Form,
  OverlayTrigger,
  Popover,
} from "react-bootstrap";
import clsx from "clsx";
import SingleSelect from "components/input/singleSelect";
import DateTimeRangePickerV2 from "./DateTimeRangeField";
import "./TimeRange.scss";

dayjs.extend(utc);
dayjs.extend(timezone);

const tz = getTimezone();

const recentOptions = intervalTime.map((item) => ({
  value: item.id,
  label: item.text,
}));

const getSelectedRecentOption = (id) => {
  return recentOptions.find((f) => `${f.value}` === id);
};

export default function TimeRange(props) {
  const { time, setTime } = props;
  const [isDisabledTime, setIsDisableTime] = useState(false);

  const [selectedRecent, setSelectedRecentTime] = useState(intervalTime[0]);
  const [selectedTime, setSelectedTime] = useState("");
  const [tmpSelectTime, setTmpSelectedTime] = useState("Specific Time");
  const handleChangeRecentTime = (selectedOption) => {
    const option = intervalTime.find((f) => f.id === selectedOption.value);
    if (option) {
      if (option.id === 0) {
        setIsDisableTime(false);
      } else {
        setIsDisableTime(true);
      }
      setSelectedRecentTime(option);

      const tmmObjectTime = {
        selectedIntervalTime: option,
      };
      const tmp = convertTextToTime(tmmObjectTime);
      const time = {
        stime: dayjs.tz(tmp.stime, tz).valueOf(),
        etime: dayjs.tz(tmp.etime, tz).valueOf(),
      };
      const dateRangeDefault = {
        stime: dayjs(new Date()).subtract(6, "h").valueOf(),
        etime: dayjs(new Date()).valueOf(),
      };
      option.id === 0 ? setDateRange(dateRangeDefault) : setDateRange(time);
      setTmpSelectedTime(option.text);
      setErrorStartDate("");
      setErrorEndDate("");
    }
  };
  const [openSelectTime, setOpenSelectTime] = useState(false);

  const [dateRange, setDateRange] = React.useState({
    stime: dayjs.utc(new Date()).subtract(6, "h").valueOf(),
    etime: dayjs.utc(new Date()).valueOf(),
  });
  const [errorStartDate, setErrorStartDate] = React.useState("");
  const [errorEndDate, setErrorEndDate] = React.useState("");

  const handleStartChange = (date) => {
    setErrorStartDate("");
    if (
      errorEndDate !== "" &&
      dayjs(date.valueOf()).isBefore(dayjs(dateRange.etime))
    ) {
      setErrorEndDate("");
    }
    const validate = validateDateTime(date.valueOf(), dateRange.etime);
    if (validate.error) {
      setErrorStartDate(validate.errorMessage);
    }
    const tmpStime = date.valueOf();
    setDateRange({ ...dateRange, stime: tmpStime });
  };
  const handleEndChange = (date) => {
    const validate = validateDateTime(dateRange.stime, date.valueOf());
    if (
      errorStartDate !== "" &&
      dayjs(date.valueOf()).isAfter(dayjs(dateRange.stime))
    ) {
      setErrorStartDate("");
    }
    setErrorEndDate("");
    if (validate.error) {
      setErrorEndDate(validate.errorMessage);
    }
    const tmpEtime = date.valueOf();
    setDateRange({ ...dateRange, etime: tmpEtime });
  };

  const handleApply = () => {
    const validate = validateDateTime(dateRange.stime, dateRange.etime);
    if (validate.error) {
      return;
    }
    const tmpSelectTimeToSearch = `${convertTimestampToReadable(
      dateRange.stime
    )} ~ ${convertTimestampToReadable(dateRange.etime)}`;
    const tmp =
      tmpSelectTime === "Specific Time"
        ? `Specific Time:  ${tmpSelectTimeToSearch}`
        : tmpSelectTime;
    setSelectedTime(tmp);
    const tmpSetTime = {
      stime: dateRange.stime,
      etime: dateRange.etime,
      selectedIntervalTime: selectedRecent,
    };
    setTime(tmpSetTime);
    setOpenSelectTime(false);
  };
  const handleDeleteTime = () => {
    const stime = dayjs(new Date()).subtract(6, "hours").tz(tz);
    const etime = dayjs(new Date()).tz(tz);

    const tmpSelectTimeToSearch = `${stime.format(
      FORMAT_TIME
    )} ~ ${etime.format(FORMAT_TIME)}`;
    const tmp =
      tmpSelectTime === "Specific Time"
        ? `Specific Time:  ${tmpSelectTimeToSearch}`
        : tmpSelectTime;
    setSelectedTime(tmp);
    const tmpSetTime = {
      stime: stime.valueOf(),
      etime: etime.valueOf(),
      selectedIntervalTime: intervalTime[0],
    };
    setTime(tmpSetTime);
  };
  const renderTimeByProp = (propTime) => {
    if (propTime && propTime.selectedIntervalTime.id !== null) {
      const tmp = convertTextToTime(propTime);
      setDateRange(tmp);
      setSelectedRecentTime(propTime.selectedIntervalTime);
      if (propTime.selectedIntervalTime.id === 0) {
        const tmpTime = `Specific Time:  ${convertTimestampToReadable(
          tmp.stime
        )} ~ ${convertTimestampToReadable(tmp.etime)}`;
        setSelectedTime(tmpTime);
        return;
      }
      setSelectedTime(propTime.selectedIntervalTime.text);
    }
  };
  React.useEffect(() => {
    renderTimeByProp(time);
  }, [time]);
  return (
    <>
      <InputGroup className="align-items-center justify-content-between">
        <OverlayTrigger
          trigger="click"
          placement="bottom"
          show={openSelectTime}
          onToggle={(nextShow) => setOpenSelectTime(nextShow)}
          rootClose
          overlay={
            <Popover
              id="popover-basic"
              className="time-range-popover"
              style={{ width: "530px" }}
            >
              <Popover.Header
                as="div"
                className="d-sm-flex d-block align-items-center justify-content-between"
              >
                <h6>Select Time</h6>
                <Button
                  className="btn btn-primary rounded-pill"
                  variant="primary"
                  type="button"
                  size="sm"
                  onClick={handleApply}
                >
                  Apply
                </Button>
              </Popover.Header>
              <Popover.Body>
                <SingleSelect
                  title="Recent"
                  listOptions={recentOptions}
                  selected={getSelectedRecentOption(
                    selectedRecent.id.toString()
                  )}
                  onSelect={handleChangeRecentTime}
                />
                <p className="fw-semibold mb-2">Specific Interval</p>
                <DateTimeRangePickerV2
                  isDisabled={isDisabledTime}
                  handleEndChange={handleEndChange}
                  handleStartChange={handleStartChange}
                  startDate={dayjs(dateRange.stime).tz(tz)}
                  endDate={dayjs(dateRange.etime).tz(tz)}
                  errorStartDate={!isDisabledTime && errorStartDate}
                  errorEndDate={!isDisabledTime && errorEndDate}
                />
              </Popover.Body>
            </Popover>
          }
        >
          <Button
            variant="outline-primary"
            type="button"
            className={clsx(
              "btn btn-wave advance_filter_button",
              openSelectTime && "active"
            )}
          >
            <i className="bx bx-calendar-event advance_icon"></i>
            <i className="bx bx-chevron-down advance_icon"></i>
          </Button>
        </OverlayTrigger>
        <Form.Control
          readOnly
          type="text"
          value={selectedTime}
          className="advance_filter_input"
          placeholder=""
          aria-label="Example text with two button addons"
        />
        <Button variant="light" onClick={handleDeleteTime}>
          <i className="bx bx-x advance_icon"></i>
        </Button>
      </InputGroup>
    </>
  );
}
