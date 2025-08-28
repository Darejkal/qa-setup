import React, { useCallback, useEffect, useMemo, useState } from "react";
import incidentRuleServices from "services/incidentRuleServices";
import { TIMES_OPTION } from "configs/commonConfigs";
import { RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WINDOW } from "../../constant";
import InputNumber from "components/input/Number";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import MultipleSelectionAutoComplete from "components/input/MultipleSelectionAutoComplete";

const optionMatch = [
  { id: 1, label: "Match" },
  { id: 0, label: "Not Match" },
];

export default function TowRuleListCombination(props) {
  const { data, update } = props;
  const [ruleList, setRuleList] = useState([]);
  const [ruleSelected1, setRuleSelected1] = useState([]);
  const [listRule1, setListRule1] = useState([]);
  const [ruleSelected2, setRuleSelected2] = useState([]);
  const [listRule2, setListRule2] = useState([]);

  const loadRuleList = useCallback(async () => {
    const params = {
      page: 1,
      size: 10000,
      type: [RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WINDOW],
    };
    try {
      const response = await incidentRuleServices.fetchAll(params);
      if (response?.data.code === 2000) {
        const rules = response?.data?.data.map((item) => {
          return { id: item.id, label: item.name };
        });
        setRuleList(rules);
        setListRule1(rules);
        setListRule2(rules);
      }
    } catch (error) {
      //
    }
  }, []);

  useEffect(() => {
    loadRuleList();
  }, [loadRuleList]);

  useEffect(() => {
    const { list_rule_1, list_rule_2 } = data.two_rule_list_combination_secui_rule_content;
    if (Array.isArray(list_rule_1)) {
      const rulesSelect = [];
      const rulesNotSelect = [];
      ruleList.forEach((rule) => {
        const findRule = list_rule_1.find((i) => i === rule.label);
        findRule && rulesSelect.push(JSON.parse(JSON.stringify(rule)));
        !findRule && rulesNotSelect.push(JSON.parse(JSON.stringify(rule)));
      });
      setListRule2(rulesNotSelect);
      setRuleSelected1(rulesSelect);
    }
    if (Array.isArray(list_rule_2)) {
      const rulesSelect = [];
      const rulesNotSelect = [];
      ruleList.forEach((rule) => {
        const findRule = list_rule_2.find((i) => i === rule.label);
        findRule && rulesSelect.push(rule);
        !findRule && rulesNotSelect.push(rule);
      });
      setListRule1(rulesNotSelect);
      setRuleSelected2(rulesSelect);
    }
  }, [ruleList, data.two_rule_list_combination_secui_rule_content.list_rule_1, data.two_rule_list_combination_secui_rule_content.list_rule_2]);

  const updateRule = (value, name) => {
    const newRuleContent = data.two_rule_list_combination_secui_rule_content;
    if (Array.isArray(value)) {
      newRuleContent[name] = value.map((i) => i.label);
    } else {
      newRuleContent[name] = value;
    }

    update({ ...data, two_rule_list_combination_secui_rule_content: newRuleContent });
  };

  const matchSelect = useMemo(() => {
    const is_match = data?.two_rule_list_combination_secui_rule_content?.is_match;
    if (is_match) {
      return optionMatch[0];
    } else {
      return optionMatch[1];
    }
  }, [data.two_rule_list_combination_secui_rule_content.is_match]);

  const handleChangeNumber = (value, name) => {
    if (value === null) {
      updateRule(0, name);
    } else {
      updateRule(value, name);
    }
  };

  const [unitSelect, setUnitSelect] = useState(TIMES_OPTION[0]);
  useEffect(() => {
    const { unit } = data.two_rule_list_combination_secui_rule_content;
    const item = TIMES_OPTION.find((rule) => rule.id === unit);
    setUnitSelect(item);
  }, [data.two_rule_list_combination_secui_rule_content.unit]);
  return (
    <div
      style={{
        paddingTop: "4px",
        marginBottom: "10px",
        border: "1px solid #999",
        borderRadius: 4,
        padding: "12px 15px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <p className="fw-semibold mb-0" style={{ width: "100px" }}>
          List rule 1
        </p>
        <MultipleSelectionAutoComplete value={ruleSelected1} options={listRule1} onChange={(value) => updateRule(value, "list_rule_1")} />
        <div style={{ color: "#014897" }}>Match and then</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <p className="fw-semibold mb-0" style={{ width: "100px" }}>
          List rule 2
        </p>
        <MultipleSelectionAutoComplete value={ruleSelected2} options={listRule2} onChange={(value) => updateRule(value, "list_rule_2")} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <SelectionAutoComplete
          value={matchSelect}
          options={optionMatch}
          onChange={(option) => {
            updateRule(option.id, "is_match");
          }}
          widthLabel={150}
        />
        {matchSelect.id === 1 && (
          <div style={{ width: "150px" }}>
            <InputNumber onChange={(v) => handleChangeNumber(v, "times")} value={data.two_rule_list_combination_secui_rule_content.times} min={1} />
          </div>
        )}
        <p className="fw-semibold mb-0" style={{ width: "80px" }}>
          {matchSelect.id === 1 ? "Time(s) in" : "In"}
        </p>
        <InputNumber onChange={(v) => handleChangeNumber(v, "size")} value={data.two_rule_list_combination_secui_rule_content.size} min={1} />
        <SelectionAutoComplete value={unitSelect} options={TIMES_OPTION} onChange={(value) => updateRule(value.id, "unit")} widthLabel={150} />
      </div>
    </div>
  );
}
