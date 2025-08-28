import React, { useCallback, useEffect, useState } from "react";
import { Card } from "react-bootstrap";
import RuleList from "./RuleList";
import InputNumber from "components/input/Number";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";

const timeOptions = [
  { label: "Second(s)", value: "SECOND" },
  { label: "Minute(s)", value: "MINUTE" },
  { label: "Hour(s)", value: "HOUR" },
  { label: "Day(s)", value: "DAY" },
];

const operatorOptions = [
  { label: "Equals", value: "==" },
  { label: "Not Equals", value: "!=" },
  { label: "Less Or Equals", value: "<=" },
  { label: "Greater Or Equals", value: ">=" },
  { label: "Less", value: "<" },
  { label: "Greater", value: ">" },
];

export default function AvgEventInTime(props) {
  const { data, update } = props;

  const [secuiRuleContent, setSecuiRuleContent] = useState({
    param1: { value: 1, unit: "MINUTE" },
    operator: "==",
    param2: { value: 1, unit: "MINUTE", percent: 1 },
  });
  const onChange = useCallback(
    (value, object, name = "") => {
      if (object === "operator") {
        update({
          ...data,
          avg_secui_rule_content: {
            ...data.avg_secui_rule_content,
            [object]: value,
          },
        });
      } else if (object === "interval") {
        update({
          ...data,
          [name]: value,
        });
      } else {
        update({
          ...data,
          avg_secui_rule_content: {
            ...data.avg_secui_rule_content,
            [object]: {
              ...data.avg_secui_rule_content[object],
              [name]: value,
            },
          },
        });
      }
    },
    [data, update]
  );

  useEffect(() => {
    setSecuiRuleContent(data.avg_secui_rule_content);
  }, [
    data.avg_secui_rule_content,
    data.avg_secui_rule_content.interval,
    data.avg_secui_rule_content.operator,
    data.avg_secui_rule_content.param1,
    data.avg_secui_rule_content.param2,
  ]);

  return (
    <div
      style={{
        marginBottom: "10px",
        border: "1px solid #999",
        borderRadius: 4,
        padding: "12px 15px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <Card.Header className=" justify-content-between">
        <Card.Title>Condition</Card.Title>
      </Card.Header>
      <RuleList data={data} update={update} widthLabel="150px" />
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <p className="fw-semibold mb-0" style={{ width: "150px" }}>
          Average Event in (1st)
        </p>
        <InputNumber
          style={{ width: "400px" }}
          onChange={(value) => onChange(value, "param1", "value")}
          value={secuiRuleContent.param1.value}
          default={1}
          min={1}
        />
        <SelectionAutoComplete
          value={timeOptions.find((time) => time.value === secuiRuleContent.param1.unit) ?? timeOptions[0]}
          options={timeOptions}
          onChange={(timeOption) => onChange(timeOption.value, "param1", "unit")}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <p className="fw-semibold mb-0" style={{ width: "150px" }}>
          Operator
        </p>
        <SelectionAutoComplete
          value={operatorOptions.find((operator) => operator.value === secuiRuleContent.operator)}
          options={operatorOptions}
          onChange={(operator) => onChange(operator.value, "operator")}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <p className="fw-semibold mb-0" style={{ width: "150px" }}>
          Average Event in (2nd)
        </p>
        <InputNumber
          style={{ width: "400px" }}
          onChange={(value) => onChange(value, "param2", "value")}
          value={secuiRuleContent.param2.value}
          default={1}
          min={1}
        />
        <SelectionAutoComplete
          value={timeOptions.find((time) => time.value === secuiRuleContent.param2.unit) ?? timeOptions[0]}
          options={timeOptions}
          onChange={(timeOption) => onChange(timeOption.value, "param2", "unit")}
        />
        <InputNumber onChange={(value) => onChange(value, "param2", "percent")} value={secuiRuleContent.param2.percent} default={1} min={1} />%
      </div>
    </div>
  );
}
