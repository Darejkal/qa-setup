import React, { useCallback, useEffect, useMemo, useState } from "react";
import CheckBoxEL from "components/input/CheckBox";
import InputNumber from "components/input/Number";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import MultipleSelectionAutoComplete from "components/input/MultipleSelectionAutoComplete";
import incidentRuleServices from "services/incidentRuleServices";
import { RULE_TYPE_STATE_LESS, RULE_TYPE_STATE_FUL, RULE_TYPE_WINDOW } from "../constant";
import { useSelector } from "react-redux";
import { fieldsSelector } from "stores/selectors/field.selector";

const typesCondition = [
  { id: 0, label: "All" },
  { id: 1, label: "At Least" },
  { id: 2, label: "All in Order" },
];

export default function RuleTypeCombination(props) {
  const { data, update } = props;
  const fields = useSelector(fieldsSelector);
  // list rule
  const [ruleList, setRuleList] = useState([]);
  const [ruleSelected, setRuleSelected] = useState([]);
  const ruleReation = useMemo(() => {
    const relation = typesCondition.find((type) => type.id === data.relation);
    return relation ?? typesCondition[1];
  }, [data.relation]);
  const loadRuleList = useCallback(async () => {
    const params = {
      page: 1,
      size: 10000,
      type: [RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WINDOW],
    };
    try {
      const response = await incidentRuleServices.fetchAll(params);
      if (response?.data.code === 2000) {
        const rules = response?.data?.data
          .map((item) => {
            return { id: item.id, label: item.name };
          })
          .filter((item) => item.id !== data.id);

        setRuleList(rules);
      }
    } catch (error) {
      //
    }
  }, [data.id]);

  useEffect(() => {
    if (data && Array.isArray(data.rule_list) && ruleList.length > 0) {
      const rules = [];
      data.rule_list.forEach((rule) => {
        const findRule = ruleList.find((i) => i.label === rule);
        findRule && rules.push(findRule);
      });
      setRuleSelected(rules);
    }
  }, [ruleList, data.rule_list, data]);

  useEffect(() => {
    loadRuleList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedSameFieldOptions = useMemo(() => {
    return fields.filter((f) => data.combination_same_fields.includes(f.label));
  }, [fields, data.combination_same_fields]);

  const diffFieldOptions = useMemo(() => {
    return fields.filter((f) => selectedSameFieldOptions.findIndex((op) => op.label === f.label) === -1);
  }, [fields, selectedSameFieldOptions]);

  const selectedDiffFieldOptions = useMemo(() => {
    return fields.filter((f) => data.combination_diff_fields.includes(f.label));
  }, [fields, data.combination_diff_fields]);

  const sameFieldOptions = useMemo(() => {
    return fields.filter((f) => selectedDiffFieldOptions.findIndex((op) => op.label === f.label) === -1);
  }, [fields, selectedDiffFieldOptions]);

  const handleChangeData = (event) => {
    const { name, value } = event.target;
    const regex = /\D/g;
    const filteredValue = value.replace(regex, "");
    if (filteredValue.includes("-")) {
      filteredValue.replace("-", "");
    }
    if (parseInt(filteredValue, 10) <= 0) {
      update({ ...data, [name]: 0 });
    } else {
      const tmp = parseInt(filteredValue, 10);
      update({ ...data, [name]: tmp.toString() });
    }
  };
  const blurChangeData = (event) => {
    const { name, value } = event.target;
    const regex = /\D/g;
    const filteredValue = value.replace(regex, "");
    if (!filteredValue || parseInt(value, 10) === 0) {
      update({ ...data, [name]: 1 });
    } else {
      const tmp = parseInt(value, 10);
      update({ ...data, [name]: tmp });
    }
  };

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", marginTop: "10px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Combination Rule
        </p>
        <MultipleSelectionAutoComplete
          value={ruleSelected}
          options={ruleList}
          onChange={(value) => {
            update({ ...data, rule_list: value.map((i) => i.label) });
          }}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Same field
        </p>
        <MultipleSelectionAutoComplete
          value={selectedSameFieldOptions}
          options={sameFieldOptions}
          onChange={(value) => {
            update({ ...data, combination_same_fields: value.map((i) => i.label) });
          }}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Diff field
        </p>
        <MultipleSelectionAutoComplete
          value={selectedDiffFieldOptions}
          options={diffFieldOptions}
          onChange={(value) => {
            update({ ...data, combination_diff_fields: value.map((i) => i.label), is_distinct: value.length === 0 ? 0 : data.is_distinct });
          }}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Need Distinct
        </p>
        <CheckBoxEL
          label=" "
          disable={data.combination_diff_fields.length === 0}
          checked={!!data.is_distinct}
          onChange={(event) =>
            update({
              ...data,
              is_distinct: event.target.checked ? 1 : 0,
              relation: event.target.checked ? 1 : data.relation,
              is_distinct_repeat: event.target.checked ? 1 : 0,
            })
          }
        />

        {!!data.is_distinct && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <p className="fw-semibold mb-0" style={{ width: "100px" }}>
                Repeat
              </p>
              <InputNumber
                change={handleChangeData}
                value={data.is_distinct_repeat ? data.is_distinct_repeat : 1}
                name="is_distinct_repeat"
                onBlur={(event) => blurChangeData(event)}
              />
            </div>
          </>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Relation
        </p>
        <SelectionAutoComplete
          value={ruleReation}
          options={typesCondition}
          onChange={(value) => {
            update({ ...data, relation: value.id });
          }}
          disabled={data.is_distinct}
        />
      </div>
    </>
  );
}
