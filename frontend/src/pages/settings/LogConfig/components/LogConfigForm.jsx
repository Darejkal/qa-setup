import React from "react";
import InputEL from "components/input/Text";
import InputNumber from "components/input/Number";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import TextArea from "components/input/Textarea";
import { LOG_CONNECTOR_TYPE } from "../constants";
import { getLogConnectorTypeValue } from "../helper";
import useCustomer from "../hooks/useCustomer";

const LogConfigForm = ({ isDetailView = false, validation, formData, onFormDataChanged }) => {
  const { customerOptions, isLoading, getSelectedCustomer } = useCustomer(isDetailView);

  const handleFormDataChange = (field, value) => {
    onFormDataChanged(field, { ...formData, [field]: value });
  };

  const renderCustomerField = () => {
    if (isDetailView) {
      return <InputEL label="Customer" value={formData.customer?.name} widthLabel={125} disabled />;
    }
    return (
      !isLoading &&
      customerOptions.length > 0 && (
        <SelectionAutoComplete
          label="Customer"
          options={customerOptions}
          onChange={(value) => {
            handleFormDataChange("customer_id", value ? value.id : value);
          }}
          widthLabel={125}
          value={getSelectedCustomer(formData.customer_id)}
          disableClearable={false}
        />
      )
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <InputEL
        label="Name"
        change={(event) => {
          handleFormDataChange("name", event.target.value);
        }}
        value={formData.name}
        helperText={validation.name}
        disabled={isDetailView}
        hasShowTooltip={isDetailView}
      />
      <TextArea
        label="Config"
        change={(value) => {
          handleFormDataChange("config", value);
        }}
        value={formData.config}
        rows={4}
        helperText={validation.config}
        maxLength={4096}
        disabled={isDetailView}
      />
      {renderCustomerField()}
      <SelectionAutoComplete
        label="Log Connector Type"
        options={LOG_CONNECTOR_TYPE}
        onChange={(value) => {
          handleFormDataChange("log_connector_type_id", value.id);
        }}
        value={getLogConnectorTypeValue(formData.log_connector_type_id)}
        helperText={validation.log_connector_type_id}
        disabled={isDetailView}
      />
      <InputNumber
        label="Interval (ms)"
        type="number"
        value={formData.interval_ms}
        placeholder="Enter Value"
        onChange={(value) => handleFormDataChange("interval_ms", value)}
        onBlur={() => {}}
        disabled={isDetailView}
        helperText={validation.interval_ms}
        min={1}
      />
      <TextArea
        label="Bookmark On"
        change={(value) => {
          handleFormDataChange("bookmark_on", value);
        }}
        value={formData.bookmark_on}
        rows={4}
        helperText={validation.bookmark_on}
        maxLength={4096}
        disabled={isDetailView}
      />
      <InputNumber
        label="Next Update At"
        type="number"
        value={formData.next_update_at}
        placeholder="Enter Value"
        onChange={(value) => handleFormDataChange("next_update_at", value)}
        onBlur={() => {}}
        helperText={validation.next_update_at}
        disabled={isDetailView}
      />
    </div>
  );
};

export default LogConfigForm;
