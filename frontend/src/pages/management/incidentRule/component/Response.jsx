import * as React from "react";
import { Modal } from "react-bootstrap";
import CheckBox from "components/input/CheckBox";
import Notification from "./Notifications";
import ResponseRule from "./ResponseRule";
import ResponseLimiter from "./ResponseLimiter";
import { RULE_TYPE_WHITELIST } from "../constant";

export default function RuleResponse({ update, data }) {
  const handleChangeEnabledRule = () => {
    update({ ...data, enable_rule: !data.enable_rule });
  };
  const marginTop = React.useMemo(() => {
    return data.type !== RULE_TYPE_WHITELIST ? "25px" : 0;
  }, [data]);
  return (
    <div style={{ padding: "0 10px" }}>
      {data.type !== RULE_TYPE_WHITELIST && (
        <>
          <Notification data={data} update={update} />
          <ResponseRule data={data} update={update} />
          <ResponseLimiter data={data} update={update} />
        </>
      )}
      <div style={{ marginTop: marginTop }}>
        <Modal.Title as="h5">Enable rule</Modal.Title>
        <CheckBox
          checked={data.enable_rule}
          onChange={handleChangeEnabledRule}
          label="Enable this rule if you want it to begin watching events right away"
        />
      </div>
    </div>
  );
}
