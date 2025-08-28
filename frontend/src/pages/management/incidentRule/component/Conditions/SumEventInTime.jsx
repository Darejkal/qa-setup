import React, { useCallback, useEffect, useState } from "react";
import { Box } from "@mui/material";
import InputNumber from "components/input/Number";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { ActionType } from "components/Dialog/constant";
import ActionColumn from "components/actionColumn/actionColumn";
import { combineText } from "helpers/string";
import RuleList from "./RuleList";
import { lightGreen } from "@mui/material/colors";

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

const operatorLogicOptions = [
  { label: "AND", value: "AND" },
  { label: "OR", value: "OR" },
];

export default function SumEventInTime(props) {
  const { data, update } = props;

  const [secuiRuleContent, setSecuiRuleContent] = useState([]);
  const onChangeInterval = useCallback(
    (name, value) => {
      update({
        ...data,
        [name]: value,
      });
    },
    [data, update]
  );
  const onChange = useCallback(
    (index, name, value) => {
      const newSumSecuiRuleContent = [...data.sum_secui_rule_content];
      newSumSecuiRuleContent.splice(index, 1, {
        ...newSumSecuiRuleContent[index],
        [name]: value,
      });
      update({
        ...data,
        sum_secui_rule_content: newSumSecuiRuleContent,
      });
    },
    [data, update]
  );

  const addCondition = useCallback(() => {
    const newSumSecuiRuleContent = [...data.sum_secui_rule_content];
    newSumSecuiRuleContent.push({
      operator_logic: "AND",
      operator: ">",
      value: 1,
    });
    update({
      ...data,
      sum_secui_rule_content: newSumSecuiRuleContent,
    });
  }, [data, update]);

  const deleteCondition = useCallback(
    (index) => {
      const newSumSecuiRuleContent = [...data.sum_secui_rule_content];
      newSumSecuiRuleContent.splice(index, 1);
      update({
        ...data,
        sum_secui_rule_content: newSumSecuiRuleContent,
      });
    },
    [data, update]
  );

  useEffect(() => {
    setSecuiRuleContent(data.sum_secui_rule_content ? data.sum_secui_rule_content : []);
  }, [data.sum_secui_rule_content]);

  return (
    <div
      style={{
        border: "1px solid #999",
        borderRadius: 4,
        marginBottom: "10px",
        padding: "10px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <RuleList data={data} update={update} />
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <p className="fw-semibold mb-0" style={{ width: "80px" }}>
          Interval
        </p>
        <InputNumber style={{ width: "400px" }} onChange={(value) => onChangeInterval("sum_size", value)} value={data.sum_size} default={1} min={1} />
        <SelectionAutoComplete
          value={timeOptions.find((time) => time.value === data.sum_unit) ?? timeOptions[0]}
          options={timeOptions}
          onChange={(timeOption) => onChangeInterval("sum_unit", timeOption.value)}
        />
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
        <p className="fw-semibold mb-0" style={{ width: "80px" }}>
          Condition
        </p>

        <Box className="condition" style={{ width: "100%", marginTop: "30px" }}>
          {secuiRuleContent.map((rule, index) => {
            return (
              <div key={combineText(JSON.stringify(rule), index)}>
                <Box style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, width: "100%" }}>
                  <Box sx={{ width: 350 }} className="d-flex" style={{ justifyContent: "flex-end" }}>
                    {index !== 0 && (
                      <SelectionAutoComplete
                        style={{ width: "400px", marginTop: 10 }}
                        value={operatorLogicOptions.find((logic) => logic.value === rule.operator_logic)}
                        options={operatorLogicOptions}
                        onChange={(logic) => onChange(index, "operator_logic", logic.value)}
                      />
                    )}
                  </Box>
                  <Box
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      flex: 1,
                      marginTop: 10,
                      marginRight: index === 0 ? 30 : 0,
                    }}
                  >
                    <Box style={{ flex: 1 }}>
                      <SelectionAutoComplete
                        value={operatorOptions.find((operator) => operator.value === rule.operator)}
                        options={operatorOptions}
                        onChange={(operator) => onChange(index, "operator", operator.value)}
                      />
                    </Box>
                    <Box style={{ flex: 1 }}>
                      <InputNumber onChange={(value) => onChange(index, "value", value)} value={rule.value} default={1} min={1} />
                    </Box>
                  </Box>
                  <div sx={{ width: 50 }}>{index !== 0 && <ActionColumn type={ActionType.Delete} action={() => deleteCondition(index)} />}</div>
                </Box>
              </div>
            );
          })}
        </Box>
        <ActionColumn type={ActionType.Create} action={addCondition} />
      </div>
    </div>
  );
}
