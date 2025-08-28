import React from "react";
import { Modal } from "react-bootstrap";
import InputEL from "components/input/Text";
import InputMultiple from "components/input/InputMultiple";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { ActionType } from "components/Dialog/constant";
import { RETENTION } from "../constant";

export default function General({ type, onChange, data, validation }) {
  const retention = React.useMemo(() => {
    const eProfile = RETENTION.find((item) => item.id === data.retention);
    if (eProfile) {
      return eProfile.label;
    }
  }, [data.retention]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <Modal.Title as="h6" style={{ marginTop: "20px" }}>
        General{" "}
      </Modal.Title>
      <InputMultiple change={(value) => onChange(value, "netbios_name")} type={type} value={data.netbios_name} label="NetBIOS Name" />
      <InputMultiple change={(value) => onChange(value, "dns_name")} type={type} value={data.dns_name} label="DNS Name" />
      <InputEL
        label="Given Name"
        disabled={type === ActionType.Details}
        change={(event) => onChange(event.target.value, "given_name")}
        value={data.given_name}
        helperText={validation.given_name}
      />
      <InputMultiple change={(value) => onChange(value, "operating_system")} type={type} value={data.operating_system} label="Operating System" />
      <InputEL
        change={(event) => onChange(event.target.value, "category")}
        disabled={type === ActionType.Details}
        value={data.category}
        label="Category"
      />
      <InputEL
        change={(event) => onChange(event.target.value, "location")}
        disabled={type === ActionType.Details}
        value={data.location}
        label="Location"
      />
      <InputEL
        change={(event) => onChange(event.target.value, "business_owner")}
        disabled={type === ActionType.Details}
        value={data.business_owner}
        label="Business Owner"
      />
      <InputEL
        change={(event) => onChange(event.target.value, "business_owner_contact")}
        disabled={type === ActionType.Details}
        value={data.business_owner_contact}
        label="Business Owner contact"
      />
      <InputEL
        change={(event) => onChange(event.target.value, "technical_owner")}
        disabled={type === ActionType.Details}
        value={data.technical_owner}
        label="Technical Owner"
      />
      <InputEL
        change={(event) => onChange(event.target.value, "technical_owner_contact")}
        disabled={type === ActionType.Details}
        value={data.technical_owner_contact}
        label="Technical Owner Contact"
      />
      <InputEL
        change={(event) => onChange(event.target.value, "description")}
        disabled={type === ActionType.Details}
        value={data.description}
        label="Description"
      />
      <SelectionAutoComplete
        label="Retention"
        onChange={(value) => onChange(value.id, "retention")}
        value={retention}
        disabled={type === ActionType.Details}
        options={RETENTION}
      />
    </div>
  );
}
