import React, { useEffect, useState } from "react";
import Textarea from "components/input/Textarea";
import { useDispatch } from "react-redux";
import { getData } from "helpers/responseServices";
import MachineTypeService from "services/machineTypeServices";
import AuditService from "services/auditServices";
import { htmlDecode } from "helpers/string";
import InputEL from "components/input/Text";
import { ActionType } from "components/Dialog/constant";
import { Message } from "components/Dialog/utils";
import ActionDialog from "components/Dialog/actionDialog";
import logsServices from "services/logsServices";
import MultipleSelectionAutoComplete from "components/input/MultipleSelectionAutoComplete";

export default function MachineTypeDialog({ machineType, title, type, openDialog, onOk, onCancel }) {
  const dispatch = useDispatch();
  const [fields, setFields] = React.useState([]);
  const [selectedFields, setSelectedFields] = useState([]);

  const [newMachineType, setNewMachineType] = useState({
    name: "",
    description: "",
    cfg_attribute_list: [],
  });

  const [helperText, setHelperText] = React.useState("");
  const [helperTextFields, setHelperTextFields] = React.useState("");

  const onChangeName = (event) => {
    const { name, value } = event.target;
    if (value === "") {
      setHelperText("Name is required.");
    } else {
      setHelperText("");
    }
    setNewMachineType({
      ...newMachineType,
      [name]: value,
    });
  };

  const addMachineType = async (values) => {
    const res = await MachineTypeService.addMachineType(values);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      onOk();
      dispatch(Message.Success.Create(title));
      AuditService.addACreationAudit({
        objectId: values.id,
        objectName: values.name,
        objectType: "Log Source Type",
      });
    } else dispatch(Message.Error.Create(errorMessage));
  };

  const editMachineType = async (values) => {
    const res = await MachineTypeService.editMachineType(values.id, values);
    const { isSuccess, errorMessage } = getData(res);
    if (isSuccess) {
      onOk();
      dispatch(Message.Success.Edit(title));
      AuditService.addAModificationAudit({
        objectId: values.id,
        objectName: values.name,
        objectType: "Log Source Type",
      });
    } else dispatch(Message.Error.Edit(errorMessage));
  };

  const deleteMachineType = async (values) => {
    const res = await MachineTypeService.deleteMachineType(values.id);
    const { isSuccess } = getData(res);
    if (isSuccess) {
      onOk();
    }
  };

  const validBeforeSave = () => {
    let check = true;
    if (newMachineType.name === "") {
      setHelperText("Name is required.");
      check = false;
    }
    if (!newMachineType.cfg_attribute_list || newMachineType.cfg_attribute_list.length === 0) {
      setHelperTextFields("Fields is required.");
      check = false;
    }
    return check;
  };

  const onOkDialog = () => {
    if (!validBeforeSave()) return;
    const formatNewMachineType = {
      ...newMachineType,
      name: newMachineType.name.trim(),
      description: newMachineType.description.trim(),
      fields: newMachineType.fields,
    };
    switch (type) {
      case ActionType.Create:
        addMachineType(formatNewMachineType);
        break;
      case ActionType.Edit:
        editMachineType(formatNewMachineType);
        break;
      case ActionType.Delete:
        deleteMachineType(formatNewMachineType);
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    if (openDialog) {
      setSelectedFields([]);
      const formatMachineType = {
        ...machineType,
        name: htmlDecode(machineType.name),
        description: htmlDecode(machineType.description),
        cfg_attribute_list: machineType?.cfg_attribute_list === "null" ? null : machineType.cfg_attribute_list,
      };
      if (formatMachineType?.cfg_attribute_list?.length > 0) {
        const tmpFields = JSON.parse(formatMachineType?.cfg_attribute_list);
        const result = fields.filter((item) => tmpFields.includes(item.value));
        setSelectedFields(result);
      }
      setNewMachineType(formatMachineType);
    }
  }, [machineType, openDialog]);

  const close = () => {
    onCancel();
    setHelperText("");
    setHelperTextFields("");
  };

  useEffect(() => {
    const getListFields = async () => {
      const response = await logsServices.getFieldsForFilters("parsed_object");
      if (response.status === 200) {
        const listSelect = [];
        for (const element of Object.keys(response.data)) {
          listSelect.push({
            value: element,
            label: element,
            type: response.data[element].type,
            operators: response.data[element].operators,
            isIgnore: response.data[element].isIgnore,
          });
        }
        const resultList = listSelect.filter((item) => !item.isIgnore);
        setFields(resultList);
      }
    };
    getListFields();
  }, []);
  const changeField = (event) => {
    setHelperTextFields("");
    const resultField = event.map((item) => item.id);
    const option1 = resultField.join(",");
    setSelectedFields(event);
    setNewMachineType({
      ...newMachineType,
      cfg_attribute_list: resultField,
    });
  };

  return (
    <ActionDialog type={type} open={openDialog} title={title} handleCancel={close} handleConfirm={onOkDialog}>
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <InputEL
          change={(event) => onChangeName(event)}
          disabled={type === ActionType.Details || type === ActionType.Delete}
          value={newMachineType.name}
          label="Name"
          widthLabel={100}
          name="name"
          placeholder="Enter Name"
          error={!!helperText}
          helperText={helperText}
        />
        <MultipleSelectionAutoComplete
          label="Fields"
          widthLabel={100}
          value={selectedFields}
          options={fields}
          onChange={changeField}
          error={!!helperTextFields}
          helperText={helperTextFields}
        />
        <Textarea
          widthLabel={100}
          change={(value) =>
            setNewMachineType({
              ...newMachineType,
              description: value,
            })
          }
          disabled={type === ActionType.Details || type === ActionType.Delete}
          value={newMachineType.description}
          label="Description"
        />
      </div>
    </ActionDialog>
  );
}
