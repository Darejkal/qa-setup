import * as React from "react";
import { Col } from "react-bootstrap";
import { useDispatch } from "react-redux";
import { Message } from "components/Dialog/utils";
import ActionDialog from "components/Dialog/actionDialog";
import InputEL from "components/input/Text";
import { FIELD_DEFAULT_VALUE, FIELD_TYPE_OPTIONS } from "./constant";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import ContentTypeFieldService from "services/contentTypeFieldServices";

export default function FieldDialog({
  title,
  type,
  openDialog,
  onOk,
  onCancel,
  contentTypeData,
  contentTypeField,
}) {
  const [fieldData, setFieldData] = React.useState({ ...FIELD_DEFAULT_VALUE });
  const [nameError, setNameError] = React.useState("");
  const [typeSelected, setTypeSelected] = React.useState(null);

  const dispatch = useDispatch();
  const handleNameChange = (event) => {
    setNameError("");
    const { value } = event.target;
    setFieldData({
      ...fieldData,
      name: value,
    });
  };

  const validateForm = () => {
    let isValid = true;
    if (!fieldData.name?.length) {
      setNameError("This field cannot be empty");
      isValid = false;
    }
    return isValid;
  };
  const clearError = () => {
    setNameError("");
  }

  const onOkDialog = async () => {
    const isValid = validateForm();
    if (!isValid) {
      return;
    }
    try {
      if (contentTypeField?.id) {
        await ContentTypeFieldService.update(contentTypeField.id, {
          contentTypeId: contentTypeData.id,
          ...fieldData,
        });
        dispatch(Message.Success.Show("Update field success"));
      } else {
        await ContentTypeFieldService.create({
          contentTypeId: contentTypeData.id,
          ...fieldData,
        });
        dispatch(Message.Success.Show("Crate field success"));
      }
      onOk();
      clearError();
      setFieldData({ ...FIELD_DEFAULT_VALUE });
    } catch (err) {
      dispatch(Message.Error.Show("Error: ", err.message));
    }
  };

  const typeChange = (event)=> {
    setTypeSelected(event);
    setFieldData({
      ...fieldData,
      type: event.id,
    });
  }

  React.useEffect(() => {
    if (contentTypeField?.id) {
      setFieldData(contentTypeField);
      const typeSelect = FIELD_TYPE_OPTIONS.find((t) => t.id === contentTypeField.type);
      setTypeSelected(typeSelect);
    } else {
      setFieldData({ ...FIELD_DEFAULT_VALUE });
    }
  }, [contentTypeField]);

  return (
    <>
      <ActionDialog
        size="lg"
        type={type}
        open={openDialog}
        title={title}
        isBackDrop={true}
        handleConfirm={onOkDialog}
        handleCancel={onCancel}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="row gy-2">
            <Col xl={12}>
              <InputEL
                label="Name"
                placeholder="Input content type name"
                value={fieldData.name}
                change={handleNameChange}
                helperText={nameError}
              />
            </Col>
            <Col xl={12}>
              <SelectionAutoComplete
                label="Field Type"
                options={FIELD_TYPE_OPTIONS}
                value={typeSelected}
                onChange={typeChange}
              />
            </Col>
          </div>
        </div>
      </ActionDialog>
    </>
  );
}
