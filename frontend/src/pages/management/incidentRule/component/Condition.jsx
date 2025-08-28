import React, { useEffect, useMemo, useState } from "react";
import { Col } from "react-bootstrap";
import InputEL from "components/input/Text";
import RuleType from "./RuleType";
import Textarea from "components/input/Textarea";
import FieldCondition from "./FieldCondition/FieldCondition";
import SumEventInTime from "./Conditions/SumEventInTime";
import AvgEventInTime from "./Conditions/AvgEventInTime";
import TowRuleListCombination from "./Conditions/TowRuleListCombination";
import {
  RULE_TYPE_AVG_EVENT_IN_TIME,
  RULE_TYPE_COMBINATION,
  RULE_TYPE_STATE_FUL,
  RULE_TYPE_STATE_LESS,
  RULE_TYPE_SUM_EVENT_IN_TIME,
  RULE_TYPE_TWO_RULE_LIST_COMBINATION,
  RULE_TYPE_WHITELIST,
  RULE_TYPE_WINDOW,
} from "../constant";
import MultipleSelectionAutoComplete from "components/input/MultipleSelectionAutoComplete";
import MachineTypeServices from "services/machineTypeServices";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { useDispatch } from "react-redux";

export default function Condition(props) {
  const [listMachineType, setListMachineType] = useState([]);
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await MachineTypeServices.fetchAll();
        const { isSuccess, data, errorMessage } = getData(res);
        if (isSuccess) {
          const formatMachineType = data
            ? data.map((item) => {
                return {
                  id: item.id,
                  label: item.name,
                  name: item.name,
                };
              })
            : [];
          setListMachineType(formatMachineType);
        } else dispatch(Message.Error.Show(errorMessage));
      } catch (error) {
        dispatch(Message.Error.Show(error.message));
      }
    };
    fetchData();
  }, []);

  const { data, update } = props;

  const change = (value, field) => {
    update({ ...data, [field]: value });
  };
  const changeName = (event) => {
    let correctedName = event.target.value;
    correctedName = correctedName.replace(/['"<>{}/\\`#$^|*?+]/gi, "");
    update({ ...data, name: correctedName });
  };

  const selectedLogSourceTypes = useMemo(() => {
    return listMachineType.filter((f) => (data.log_source_type_list ?? []).includes(f.id));
  }, [listMachineType, data.log_source_type_list]);

  return (
    <>
      <div className="mb-2" style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "10px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Name
        </p>
        <InputEL change={(value) => changeName(value)} value={data.name} />
      </div>
      <Col xl={12} className="mt-2 mb-2 d-flex flex-row align-items-center" style={{ gap: "12px" }}>
        <p className="fw-semibold mb-0" style={{ width: "200px" }}>
          Log Source Type
        </p>
        <MultipleSelectionAutoComplete
          placeholder="Select Log Source Type"
          options={listMachineType}
          onChange={(options) => {
            change(
              options.map((item) => item.value),
              "log_source_type_list"
            );
          }}
          onDelete={(option) => {
            change(
              data.filter((f) => f !== option.value),
              "log_source_type_list"
            );
          }}
          value={selectedLogSourceTypes}
        />
      </Col>
      <Col xl={12} className="mb-2">
        <RuleType data={data} update={update} />
      </Col>
      <Col xl={12} className="mb-2">
        {[RULE_TYPE_COMBINATION, RULE_TYPE_STATE_FUL, RULE_TYPE_STATE_LESS, RULE_TYPE_WHITELIST, RULE_TYPE_WINDOW].includes(data.type) && (
          <FieldCondition data={data} update={update} />
        )}
      </Col>
      <Col xl={12} className="mb-2">
        {[RULE_TYPE_SUM_EVENT_IN_TIME].includes(data.type) && <SumEventInTime data={data} update={update} />}
        {[RULE_TYPE_AVG_EVENT_IN_TIME].includes(data.type) && <AvgEventInTime data={data} update={update} />}
        {[RULE_TYPE_TWO_RULE_LIST_COMBINATION].includes(data.type) && <TowRuleListCombination data={data} update={update} />}
      </Col>
      <Col xl={6} lg={6} md={6} sm={12} className="mb-2">
        <Textarea label="Description" change={(value) => change(value, "notes")} value={data.notes} rows={4} maxLength={4096} />
      </Col>
      <Col xl={6} lg={6} md={6} sm={12} className="mb-2">
        <Textarea
          label="Performance Analysis"
          change={(value) => change(value, "performance_analysis")}
          value={data.performance_analysis}
          rows={4}
          maxLength={4096}
        />
      </Col>
    </>
  );
}
