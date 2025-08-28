import React, { useEffect, useState } from "react";
import { Button, Form } from "react-bootstrap";
import InputEL from "components/input/Text";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { useDispatch } from "react-redux";
import { ActionType } from "components/Dialog/constant";
import { getData } from "helpers/responseServices";
import ActionDialog from "components/Dialog/actionDialog";
import { Message } from "components/Dialog/utils";
import CustomScriptServices from "services/customScriptServices";
import AuditService from "services/auditServices";
import MultipleSelectionAutoComplete from "components/input/MultipleSelectionAutoComplete";
import { CUSTOM_SCRIPT_EMPTY, MAX_FILE_SIZE_UPLOAD } from "./constant";

export default function CustomScriptDialog({ CustomScript, staticFields, title, type, openDialog, onOk, onCancel }) {
  const dispatch = useDispatch();
  const [data, setData] = useState(CUSTOM_SCRIPT_EMPTY);

  const [helperTextName, setHelperTextName] = useState("");
  const [helperTextFile, setHelperTextFile] = useState("");

  const checkTypeFile = (interpreter) => {
    switch (interpreter) {
      case "python":
        return ".py";
      case "perl":
        return ".pl";
      case "bash":
        return ".sh";
      default:
        return ".py";
    }
  };

  const onChange = (field, value) => {
    if (field === "name" && value) {
      setHelperTextName("");
    }
    if (field === "interpreter" && value) {
      setData({ ...data, myTextFile: null, filename: "" });
    }
    setData({
      ...data,
      [field]: value,
    });
  };

  const add = async (values) => {
    try {
      const res = await CustomScriptServices.addCustomScript(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.get("name"),
          objectType: "Custom Script",
        });
      } else {
        dispatch(Message.Error.Create(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const edit = async (id, data) => {
    try {
      const res = await CustomScriptServices.editCustomScript(id, data);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: id,
          objectName: data.get("name"),
          objectType: "Custom Script",
        });
      } else {
        dispatch(Message.Error.Edit(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const validForm = () => {
    clearError();
    let check = true;
    if (!data.name) {
      setHelperTextName("Name is required.");
      check = false;
    }
    if (!data.filename && !data.myTextFile) {
      setHelperTextFile("Script File is required.");
      check = false;
    }
    return check;
  };

  const onOkDialog = () => {
    const formData = new FormData();
    formData.append("name", data.name.trim());
    formData.append("description", data.description.trim());
    formData.append("interpreter", data.interpreter);
    formData.append("filename", data.filename);
    formData.append("myTextFile", data.myTextFile);
    formData.append("parameter", JSON.stringify(data.parameter));
    if (!validForm()) return;
    switch (type) {
      case ActionType.Create:
        add(formData);
        break;
      case ActionType.Edit:
        edit(data.id, formData);
        break;
      default:
        break;
    }
  };

  const getParameter = (parameter) => {
    try {
      return Array.isArray(parameter) ? parameter : JSON.parse(parameter);
    } catch (_) {
      return [];
    }
  };

  useEffect(() => {
    if (openDialog) {
      const formatData = {
        ...CustomScript,
        parameter: getParameter(CustomScript.parameter),
        name: CustomScript.name.trim(),
      };
      setData(formatData);
    }
  }, [CustomScript, openDialog]);

  const clearError = () => {
    setHelperTextName("");
    setHelperTextFile("");
  };

  const close = () => {
    onCancel();
    clearError();
  };

  const handleFileChange = (event) => {
    const fileSize = event.target.files[0].size;
    if (fileSize <= MAX_FILE_SIZE_UPLOAD) {
      setData({
        ...data,
        myTextFile: event.target.files[0],
        filename: event.target.files[0].name,
      });
      setHelperTextFile("");
    } else {
      setHelperTextFile("File size is not greater than 5MB");
    }
  };
  const handleFileClick = (event) => {
    event.target.value = "";
  };

  return (
    <ActionDialog type={type} open={openDialog} title={title} handleConfirm={type !== ActionType.Details ? onOkDialog : null} handleCancel={close}>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL
          change={(event) => onChange("name", event.target.value)}
          disabled={type === ActionType.Details}
          value={data.name}
          label="Name"
          widthLabel={120}
          name="name"
          placeholder="Enter Name"
          error={!!helperTextName}
          helperText={helperTextName}
          hasShowTooltip
        />
        <InputEL
          change={(event) => onChange("description", event.target.value)}
          disabled={type === ActionType.Details}
          value={data.description}
          label="Description"
          widthLabel={120}
          name="description"
          placeholder="Enter Description"
          hasShowTooltip
        />
        <SelectionAutoComplete
          label="Interpreter"
          widthLabel={120}
          disabled={type === ActionType.Details}
          value={data.interpreter}
          options={["python", "perl", "bash"]}
          onChange={(option) => onChange("interpreter", option.value)}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ flex: 1 }}>
            <InputEL label="Script File" disabled={true} value={data.filename} error={!!helperTextFile} helperText={helperTextFile} />
          </div>
          <Button style={{ padding: "4px", cursor: "pointer", alignSelf: "end" }} className="rounded-pill" disabled={type === ActionType.Details}>
            <Form.Group controlId="formFile" style={{ height: "26px" }}>
              <Form.Label style={{ margin: 0, color: '#fff', padding: "2px" }}>Browse</Form.Label>
              <Form.Control hidden type="file" accept={checkTypeFile(data.interpreter)} onChange={handleFileChange} onClick={handleFileClick} />
            </Form.Group>
          </Button>
        </div>

        <MultipleSelectionAutoComplete
          label="Parameter"
          disabled={type === ActionType.Details}
          options={staticFields.map((item) => ({
            value: item || item,
            id: item,
            label: item,
          }))}
          onChange={(value) =>
            onChange(
              "parameter",
              value.map((item) => item.value)
            )
          }
          value={data.parameter.map((item) => ({
            value: item || item,
            id: item,
            label: item,
          }))}
        />
      </div>
    </ActionDialog>
  );
}
