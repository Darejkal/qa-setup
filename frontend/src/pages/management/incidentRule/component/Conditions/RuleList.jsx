import React, { useEffect, useState } from "react";
import MultipleSelectionAutoComplete from "components/input/MultipleSelectionAutoComplete";
import incidentRuleServices from "services/incidentRuleServices";
import { RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WINDOW } from "../../constant";

export default function RuleList(props) {
  const { data, update } = props;
  const [ruleList, setRuleList] = useState([]);
  const [ruleSelected, setRuleSelected] = useState([]);
  const widthLabelDisplay = props.widthLabel ?? "80px";
  const loadRuleList = async () => {
    const params = { page: 1, size: 10000, type: [RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WINDOW] };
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
  };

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
  }, []);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <p className="fw-semibold mb-0" style={{ width: widthLabelDisplay }}>
        Rule List
      </p>
      <MultipleSelectionAutoComplete
        value={ruleSelected}
        options={ruleList}
        onChange={(value) => {
          update({ ...data, rule_list: value.map((i) => i.label) });
        }}
      />
    </div>
  );
}
