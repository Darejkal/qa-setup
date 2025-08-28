import * as React from "react";
import { Col, Form, Row } from "react-bootstrap";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

import SingleSelect from "components/input/singleSelect";
import { foundItem } from "configs/commonConfigs";
import InputNumber from 'components/input/Number';

dayjs.extend(utc);

export default function Repeat({ defaultData, setDefaultData }) {
  const listFrequency  = [
    { label: "Day(s)", value: 1 },
    { label: "Week(s)", value: 2 },
    { label: "Month(s)", value: 3 },
    { label: "Year(s)", value: 4 },
  ];

  return (
    <Col xl={12}>
      <Row>
        <Col xl={3} md={3} style={{display: "flex", alignItems: "center"}}>
          <Form.Check
            type="checkbox"
            label="Repeat"
            checked={defaultData.repeat}
            onChange={(e) =>
              setDefaultData({ ...defaultData, repeat: e.target.checked })
            }
          />
        </Col>
        <Col xl={1} md={1} style={{ display: "flex", justifyContent: "center", alignItems: "center", opacity: defaultData.repeat ? 1 : 0.5 }}>
          <label class="form-label" style={{ marginBlockEnd: '0px' }}>Every</label>
        </Col>
        <Col xl={2} md={2}>
          <InputNumber
            value={defaultData.every}
            disabled={!defaultData.repeat}
            onChange={(e) => setDefaultData({ ...defaultData, every: e })}
          />
        </Col>
        <Col xl={3} md={3} style={{ opacity: defaultData.repeat ? 1 : 0.5 }}>
          <SingleSelect
            disabled={!defaultData.repeat}
            listOptions={listFrequency }
            selected={foundItem(listFrequency , defaultData?.frequency )}
            onSelect={(option) => {
              setDefaultData({ ...defaultData, frequency : option?.value });
            }}
            width="250px"
          />
        </Col>
      </Row>
      
    </Col>
  );
}
