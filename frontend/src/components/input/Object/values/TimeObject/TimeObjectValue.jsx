import React, { useEffect, useState } from "react";
import _ from "lodash";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import SelectCustom from "components/input/SelectionAutoComplete";
import { TIME_UNIT_WITH_LASTN_TIME } from "configs/commonConfigs";
import { getDayOfTheMonthOptions, getDayOfTheWeekOptions, getTimeOptions } from "./utils";
import DateTimeFieldCustom from "components/input/DateTimeField";
import InputNumber from "components/input/Number";
import { Col } from "react-bootstrap";

dayjs.extend(utc);

const dayOfMonthOption = getDayOfTheMonthOptions();
const dayOfWeekOption = getDayOfTheWeekOptions();
const timeOption = getTimeOptions();

const TimeObjectValue = (props) => {
  const { item, setItem, errorMessage, setMessageError } = props;
  const [timeLocal, setTimeLocal] = useState("");
  const handleChangeDay = (option) => {
    setMessageError("");
    const valueClone = _.cloneDeep(item.time_object);
    valueClone.value = parseInt(option.id, 10);
    setItem({ ...item, time_object: valueClone });
  };
  const handleChangeDayOfWeek = (option) => {
    setMessageError("");
    const valueClone = _.cloneDeep(item.time_object);
    valueClone.value = option.id;
    setItem({ ...item, time_object: valueClone });
  };
  const handleChangeDatetime = (val) => {
    setMessageError("");
    const valueClone = _.cloneDeep(item.time_object);
    valueClone.value = Math.floor(val.valueOf() / 1000) * 1000;
    setItem({ ...item, time_object: valueClone });
  };
  const handleChangeTime = (val) => {
    setMessageError("");
    let [hour, minute] = val.id.split(":");
    hour = parseInt(hour, 10);
    minute = parseInt(minute, 10);
    const valueClone = _.cloneDeep(item.time_object);
    valueClone.value = [hour, minute, 0];
    setItem({ ...item, time_object: valueClone });
  };
  const handleChangeNumber = (val) => {
    setMessageError("");
    const valueClone = _.cloneDeep(item.time_object);
    valueClone.value = parseInt(val, 10);
    setItem({ ...item, time_object: valueClone });
  };

  const handleChangeUnit = (val) => {
    setMessageError("");
    const valueClone = _.cloneDeep(item.time_object);
    valueClone.unit = val.value;
    setItem({ ...item, time_object: valueClone });
  };

  const convertTime2TimeLocal = (value) => {
    let minute = value.value[1];
    let hour = value.value[0];
    minute = minute < 10 ? `0${minute}` : minute.toString();
    hour = hour < 10 ? `0${hour}` : hour.toString();

    return `${hour}:${minute}`;
  };

  useEffect(() => {
    if (item.time_object.type === "TIME") {
      setTimeLocal(convertTime2TimeLocal(item.time_object));
    }
  }, [item.time_object]);

  if (item.time_object.type === "DAY_OF_MONTH") {
    return <SelectCustom value={item.time_object.value.toString()} options={dayOfMonthOption} onChange={handleChangeDay} className="custom-select" />;
  }

  if (item.time_object.type === "DAY_OF_WEEK") {
    return (
      <SelectCustom value={item.time_object.value.toString()} options={dayOfWeekOption} onChange={handleChangeDayOfWeek} className="custom-select" />
    );
  }

  if (item.time_object.type === "TIME") {
    return <SelectCustom value={timeLocal} options={timeOption} onChange={handleChangeTime} className="custom-select" />;
  }

  if (item.time_object.type === "DATE_TIME") {
    return <DateTimeFieldCustom dateTimeValue={dayjs.utc(item.time_object.value)} handleChange={handleChangeDatetime} errDate={errorMessage} />;
  }

  if (item.time_object.type === "LAST_NTIME") {
    return (
      <div className="hstack gap-2">
        <Col>
          <InputNumber
            type="number"
            value={item.time_object.value}
            placeholder="Enter Value"
            name="last_n_time_value"
            onChange={(e) => handleChangeNumber(e)}
            onBlur={(event) => { }}
          />
        </Col>
        <SelectCustom
          value={TIME_UNIT_WITH_LASTN_TIME.find((time) => time.value === item.time_object.unit) ?? TIME_UNIT_WITH_LASTN_TIME[0]}
          options={TIME_UNIT_WITH_LASTN_TIME}
          onChange={(e) => handleChangeUnit(e)}
          className="custom-select"
          widthLabel={120}
        />
        <Col></Col>
      </div>
    );
  }
  return null;
};

export default TimeObjectValue;
