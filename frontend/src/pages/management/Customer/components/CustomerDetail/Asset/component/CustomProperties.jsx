import React from "react";
import { Modal } from "react-bootstrap";
import InputMultiple from "components/input/InputMultiple";

export default function CustomProperties({ type, onChange, data }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <Modal.Title as="h6" style={{ marginTop: "20px" }}>
        Custom Properties{" "}
      </Modal.Title>
      <InputMultiple change={(value) => onChange(value, "custom_name")} type={type} value={data.custom_name} label="Name" />
      <InputMultiple change={(value) => onChange(value, "custom_type")} type={type} value={data.custom_type} label="Type" />
      <InputMultiple change={(value) => onChange(value, "custom_value")} type={type} value={data.custom_value} label="Value" />
    </div>
  );
}
