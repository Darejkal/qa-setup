import React, { useCallback } from "react";

import _ from "lodash";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import TimeObjectValue from "./TimeObjectValue";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { Col } from "react-bootstrap";
import { DAY_OF_THE_WEEK } from "./constants";

dayjs.extend(utc);

const listType = [
  { id: "DAY_OF_MONTH", label: "DAY_OF_MONTH" },
  { id: "DAY_OF_WEEK", label: "DAY_OF_WEEK" },
  { id: "TIME", label: "TIME" },
  { id: "DATE_TIME", label: "DATE_TIME" },
  // { id: "LAST_NTIME", label: "LAST_NTIME" },
];

const TimeObject = ({ item, setItem, errorMessage, setMessageError }) => {
  const handleTypeChange = useCallback(
    (option) => {
      const value = _.cloneDeep(item.time_object);
      value.type = option.id;
      if (["DAY_OF_MONTH", "LAST_NTIME"].includes(value.type)) {
        value.value = 1;
        value.unit = 0;
      }
      if (value.type === "DAY_OF_WEEK") {
        value.value = DAY_OF_THE_WEEK.Monday;
      }
      if (value.type === "TIME") {
        value.value = [0, 0, 0];
      }
      if (value.type === "DATE_TIME") {
        value.value = Math.floor(dayjs.utc(new Date()).valueOf() / 1000) * 1000;
      }
      setItem({ ...item, time_object: value });
    },
    [item, setItem]
  );

  return (
    <>
      <Col xs={12} className="mb-2">
        <SelectionAutoComplete label="Type" value={item.time_object.type} options={listType} onChange={handleTypeChange} className="custom-select" />
        {/* </Grid> */}
      </Col>
      <Col xs={12}>
        <p className="fw-semibold mb-2">Value</p>
        <div sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, width: "100%" }}>
          <TimeObjectValue item={item} setItem={setItem} errorMessage={errorMessage ?? ""} setMessageError={setMessageError} />
        </div>
      </Col>
    </>
  );
};

export default TimeObject;
