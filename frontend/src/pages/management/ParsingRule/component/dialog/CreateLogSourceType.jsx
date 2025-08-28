import * as React from "react";
import { Form } from "react-bootstrap";
import _ from "lodash";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import { DIALOG_PARSER } from "configs/index";
import ParserEditorService from "services/parserEditorService";
import AuditService from "services/auditServices";
import ActionDialog from "components/Dialog/actionDialog";
import { ActionType } from "components/Dialog/constant";
import InputEL from "components/input/Text";
import { getData } from "helpers/responseServices";
import { Message } from "components/Dialog/utils";
import { setLogSourceType } from "../../stores/action";
import { EMPTY_LOG_SOURCE_TYPE, DEFAULT_PROPERTY } from "./constant";
import MachineTypeSelect from "../MachineTypeSelect";

export default function CreateLogSourceType({ handleCloseDialog, isShow, handleRefresh }) {
  const { t } = useTranslation("t");
  const dispatch = useDispatch();
  const [dataCreate, setDataCreate] = React.useState(EMPTY_LOG_SOURCE_TYPE);
  const [dateForUpdate, setDataForUpdate] = React.useState(EMPTY_LOG_SOURCE_TYPE);

  const [helperTextName, setHelperTextName] = React.useState("");
  const [helperTextMachineType, setHelperTextMachineType] = React.useState("");

  const validBeforeSave = () => {
    let check = true;
    if (!dataCreate.name) {
      setHelperTextName(t("Name is required."));
      check = false;
    }
    if (!dataCreate.machine_type_id) {
      setHelperTextMachineType("Must choose Log source type.");
      check = false;
    }
    return check;
  };

  const handleCreate = async (type) => {
    clearError();
    if (!validBeforeSave()) return;
    try {
      const res = await ParserEditorService.logSourceType.create(dataCreate);
      const { isSuccess, data, errorMessage } = getData(res);
      if (isSuccess) {
        if (data.is_preprocessor === 1) {
          const newProperties = [];
          const result_properties = _.clone(DEFAULT_PROPERTY);
          result_properties.parsing_rule_id = data.id;
          newProperties.push(result_properties);
          const tmp = { ...data, properties: newProperties };
          setDataForUpdate(tmp);
          try {
            handleUpdate(tmp);
          } catch (error) {
            dispatch(Message.Error.Create(error));
          }
        } else {
          dispatch(Message.Success.Create());
          dispatch(setLogSourceType(data));
          handleCloseDialogLocal();
          handleRefresh();
          AuditService.addACreationAudit({
            objectName: dataCreate.name,
            objectType: "Log Parsing Rule",
          });
        }
      } else dispatch(Message.Error.Create(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };

  const clearError = () => {
    setHelperTextMachineType("");
    setHelperTextName("");
  };

  const handleCloseDialogLocal = () => {
    setDataCreate(EMPTY_LOG_SOURCE_TYPE);
    clearError();
    handleCloseDialog();
  };
  const handleUpdate = async (value) => {
    try {
      const response = await ParserEditorService.logSourceType.updateAfterCreate(value);
      const { isSuccess, errorMessage, data } = getData(response);
      if (isSuccess) {
        dispatch(Message.Success.Create());
        dispatch(setLogSourceType(data));
        handleCloseDialogLocal();
        handleRefresh();
        AuditService.addACreationAudit({
          objectName: dataCreate.name,
          objectType: "Log Parsing Rule",
        });
      } else {
        dispatch(Message.Error.Create(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  const handleChangeProcess = (event) => {
    const checked = event.target.checked;
    const newProperties = [];
    newProperties.push(DEFAULT_PROPERTY);
    if (checked) {
      setDataCreate({ ...dataCreate, is_preprocessor: dataCreate.is_preprocessor === 0 ? 1 : 0 });
    }
  };
  return (
    <ActionDialog
      type={ActionType.Create}
      title="Log Parsing Rule"
      open={isShow}
      handleConfirm={() => handleCreate(DIALOG_PARSER.LIST_LOG_SOURCE_TYPE)}
      handleCancel={handleCloseDialogLocal}
    >
      <InputEL
        maxLength={128}
        change={(e) => setDataCreate({ ...dataCreate, name: e.target.value })}
        value={dataCreate.name}
        label="Name"
        name="name"
        widthLabel={100}
        placeholder="Enter Name"
        error={!!helperTextName}
        helperText={helperTextName}
      />
      <div className="mt-3">
        <MachineTypeSelect
          isShowWarning={false}
          change={(id) => setDataCreate({ ...dataCreate, machine_type_id: id })}
          value={dataCreate.machine_type_id}
          helperText={helperTextMachineType}
        />
      </div>
      <div className="mt-3" style={{ fontSize: "14px", fontWeight: "600" }}>
        <Form.Check onClick={(e) => handleChangeProcess(e)} value={dataCreate.is_preprocessor} label="Is for pre process" />
      </div>
    </ActionDialog>
  );
}
