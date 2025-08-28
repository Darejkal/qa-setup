import React from "react";
import CheckBox from "components/input/CheckBox";
import { Modal } from "react-bootstrap";
import Forwarding from "./RuleResponse/Forwarding";
import AddReferenceSet from "./RuleResponse/AddReferenceSet";
import RemoveReferenceSet from "./RuleResponse/RemoveReferenceSet";
import CustomScript from "./RuleResponse/CustomScript";

export default function ResponseRule({ data, update }) {
  return (
    <>
      <div style={{ margin: "20px 0 10px 0" }}>
        <Modal.Title as="h5">Rule Response</Modal.Title>
        <div style={{ marginTop: "8px" }}> Choose the response(s) to make when an event triggers this rule</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div>
          <CheckBox
            name="forward_enable"
            onChange={() => update({ ...data, forward_enable: data.forward_enable === 1 ? 0 : 1 })}
            label="Forwarding"
            checked={!!data.forward_enable}
          />
          {!!data.forward_enable && <Forwarding data={data} update={update} />}
        </div>

        <div>
          <CheckBox
            name="custom_script_enable"
            onChange={() => update({ ...data, custom_script_enable: data.custom_script_enable === 1 ? 0 : 1 })}
            label="Execute custom script"
            checked={!!data.custom_script_enable}
          />
          {!!data.custom_script_enable && <CustomScript data={data} update={update} />}
        </div>
        <div>
          <CheckBox
            name="reference_add_enable"
            onChange={() => update({ ...data, reference_add_enable: data.reference_add_enable === 1 ? 0 : 1 })}
            label="Add to a reference set"
            checked={!!data.reference_add_enable}
          />
          {!!data.reference_add_enable && <AddReferenceSet data={data} update={update} />}
        </div>
        <div>
          <CheckBox
            name="reference_remove_enable"
            onChange={() => update({ ...data, reference_remove_enable: data.reference_remove_enable === 1 ? 0 : 1 })}
            label="Remove from a reference set"
            checked={!!data.reference_remove_enable}
          />
          {!!data.reference_remove_enable && <RemoveReferenceSet data={data} update={update} />}
        </div>
      </div>
    </>
  );
}
