import React from "react";
import {
  RULE_TYPE_COMBINATION,
  RULE_TYPE_STATE_LESS,
  RULE_TYPE_STATE_FUL,
  RULE_TYPE_SUM_EVENT_IN_TIME,
  RULE_TYPE_AVG_EVENT_IN_TIME,
  RULE_TYPE_TWO_RULE_LIST_COMBINATION,
  RULE_TYPE_FIELD_VALUE_CHANGE_MANY_TIME,
  RULE_TYPE_WHITELIST,
  RULE_TYPE_WINDOW,
} from "../constant";
import RuleTypeScore from "./RuleTypeScore";
import RuleTypeMatchAtLeast from "./RuleTypeMatchAtLeast";
import RuleTypeCombination from "./RuleTypeCombination";
import FieldChangeManyTime from "./Conditions/FieldChangeManyTime";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";

const ruleType = [
  { id: RULE_TYPE_STATE_LESS, label: RULE_TYPE_STATE_LESS },
  { id: RULE_TYPE_STATE_FUL, label: RULE_TYPE_STATE_FUL },
  { id: RULE_TYPE_COMBINATION, label: RULE_TYPE_COMBINATION },
  { id: RULE_TYPE_SUM_EVENT_IN_TIME, label: RULE_TYPE_SUM_EVENT_IN_TIME },
  { id: RULE_TYPE_AVG_EVENT_IN_TIME, label: RULE_TYPE_AVG_EVENT_IN_TIME },
  {
    id: RULE_TYPE_TWO_RULE_LIST_COMBINATION,
    label: RULE_TYPE_TWO_RULE_LIST_COMBINATION,
  },
  {
    id: RULE_TYPE_FIELD_VALUE_CHANGE_MANY_TIME,
    label: RULE_TYPE_FIELD_VALUE_CHANGE_MANY_TIME,
  },
  { id: RULE_TYPE_WHITELIST, label: RULE_TYPE_WHITELIST },
  { id: RULE_TYPE_WINDOW, label: RULE_TYPE_WINDOW },
];

export default function RuleType(props) {
  const { data, update } = props;

  const changeRuleType = (value) => {
    let secuiRuleCOntent = null;
    if ([RULE_TYPE_STATE_LESS, RULE_TYPE_STATE_FUL, RULE_TYPE_COMBINATION, RULE_TYPE_WINDOW].includes(value.id)) {
      secuiRuleCOntent = [];
    } else {
      secuiRuleCOntent = data.secui_rule_content;
    }
    if ([RULE_TYPE_STATE_FUL, RULE_TYPE_WINDOW].includes(value.id) && data.secui_rule_content.length === 0) {
      secuiRuleCOntent = [
        {
          field: "customer_id",
          group_by: 3,
          operator: "equals",
          operator_logic: "",
          tab: "manual",
          type: "number",
          type_object: "MANUAL",
          value: null,
          value_display: "",
          time_object: {
            type: "DAY_OF_MONTH",
            value: 1,
            unit: 0,
          },
        },
      ];
    }
    update({
      ...data,
      type: value.id,
      relation: value.id === RULE_TYPE_COMBINATION ? 1 : data.relation,
      secui_rule_content: secuiRuleCOntent,
      avg_secui_rule_content:
        value.id === RULE_TYPE_AVG_EVENT_IN_TIME
          ? {
              param1: {
                value: 1,
                unit: "MINUTE",
              },
              operator: "==",
              param2: {
                value: 1,
                unit: "MINUTE",
                percent: 1,
              },
            }
          : {},
      two_rule_list_combination_secui_rule_content:
        value.id === RULE_TYPE_TWO_RULE_LIST_COMBINATION
          ? {
              list_rule_1: [],
              list_rule_2: [],
              is_match: 1,
              times: 1,
              size: 1,
              unit: "MINUTE",
            }
          : {},
      avg_interval_size: 1,
      avg_interval_unit: "MINUTE",
      sum_secui_rule_content:
        value.id === RULE_TYPE_SUM_EVENT_IN_TIME
          ? [
              {
                operator_logic: "",
                operator: ">",
                value: 1,
              },
            ]
          : [],
      sum_size: 1,
      sum_unit: "MINUTE",
    });
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", marginTop: "10px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Type
        </p>
        <SelectionAutoComplete onChange={changeRuleType} disabled={data?.id !== 0} value={data?.type} options={ruleType} widthLabel={200} />
      </div>

      {data && data.type === RULE_TYPE_COMBINATION && <RuleTypeCombination data={data} update={update} />}
      {[RULE_TYPE_COMBINATION, RULE_TYPE_STATE_FUL, RULE_TYPE_FIELD_VALUE_CHANGE_MANY_TIME, RULE_TYPE_WINDOW].includes(data?.type) && (
        <RuleTypeMatchAtLeast data={data} update={update} />
      )}
      {[RULE_TYPE_FIELD_VALUE_CHANGE_MANY_TIME].includes(data?.type) && <FieldChangeManyTime data={data} update={update} />}
      {[RULE_TYPE_COMBINATION].includes(data?.type) && <RuleTypeScore data={data} update={update} />}
    </>
  );
}
