import * as React from "react";
import { Row, Col } from "react-bootstrap";
import { Chip, Box } from "@mui/material";
import { useDispatch } from "react-redux";
import _ from "lodash";
import ActionDialog from "components/Dialog/actionDialog";

import SingleSelect from "components/input/singleSelect";
import InputEL from "components/input/Text";
import ReferSetValueContent from "./referenceSetValueContent";
import ButtonDropdown from "components/input/buttonDropdown";
import { Message } from "components/Dialog/utils";
import { ActionType } from "components/Dialog/constant";
import { UNIT_TIME, DEFAULT_REFERENCE_SET, TYPE } from "./constant";
import { getData } from "helpers/responseServices";
import { combineText, generateRandomString, isIp, isSHA256, isValidURL } from "helpers/string";
import useReferenceSetValue from "./useReferenceSetValue";
import referenceSetServices from "services/referenceSetServices";

export default function ReferenceSetDialog({ id, referenceSet, openDialog, title, type, onOk, onCancel, readOnly }) {
  const dispatch = useDispatch();
  const [newReferenceSet, setNewReferenceSet] = React.useState(DEFAULT_REFERENCE_SET);
  const [referenceSetValue, setReferenceSetValue] = React.useState([]);
  const isMultiline = React.useMemo(() => newReferenceSet.name.length > 50, [newReferenceSet.name]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [validation, setValidation] = React.useState({
    name: "",
    value: "",
  });
  const [valueInput, setValueInput] = React.useState("");

  const onChange = React.useCallback(
    (field, value) => {
      if (field === "name") {
        setValidation({ ...validation, name: "" });
      }
      setNewReferenceSet({
        ...newReferenceSet,
        [field]: value,
      });
    },
    [newReferenceSet]
  );
  const validateValueBasedOnType = React.useCallback((value, type) => {
    let check = true;
    let validation = {};
    if (type === "ipv4-addr") {
      if (!isIp(value)) {
        check = false;
        validation = { ...validation, value: "Not ipv4-addr" };
      }
    }
    if (type === "url") {
      if (!isValidURL(value)) {
        validation = { ...validation, value: "Not url" };
        check = false;
      }
    }
    if (type === "sha256") {
      if (!isSHA256(value)) {
        validation = { ...validation, value: "Not sha256" };
        check = false;
      }
    }
    if (type === "number") {
      const regex = /^\d+$/;
      if (!regex.test(value)) {
        validation = { ...validation, value: "Not number" };
        check = false;
      }
    }
    return { check, validation };
  }, []);
  const handleEnter = (e) => {
    if (e.keyCode === 13 && valueInput) {
      const val = _.clone(referenceSetValue);
      const index = val.findIndex((item) => item === valueInput);
      if (index !== -1) {
        setValidation((prev) => ({ ...prev, value: "The value entered is already registered" }));
        return;
      }

      const { check, validation: nextValidation } = validateValueBasedOnType(valueInput, newReferenceSet.type);

      if (check) {
        val.push(valueInput);
        setReferenceSetValue(val);
        setValueInput("");
        setValidation({ name: "", value: "" });
      } else {
        setValidation((prev) => ({ ...prev, ...nextValidation }));
      }
    }
  };
  const handleDeleteChip = (index) => {
    let val = _.clone(referenceSetValue);
    val = val.filter((_, i) => index !== i);
    setReferenceSetValue(val);
  };
  const renderValueFieldLabel = () => {
    let text = "Value";
    if (type !== ActionType.Details && readOnly === 0) {
      text = "";
    }
    return (
      <p className="fw-semibold mb-0">{text}</p>
      // <Box className={`${style.colorHeaderInput}`} sx={{ width: "130px" }}>
      //   {text}
      // </Box>
    );
  };
  const renderValueChips = () => {
    if (readOnly === 0 && type !== ActionType.Details) {
      return referenceSetValue.map((chip, index) => (
        <>
          <Chip
            sx={{ maxWidth: "100%" }}
            key={combineText("referenceSetValue", index)}
            label={chip}
            // className={`${style.chip}`}
            onDelete={() => handleDeleteChip(index)}
            disabled={type === ActionType.Details}
            style={{ margin: "0 8px 8px" }}
          />
        </>
      ));
    }
    return null;
  };
  const renderValueTable = () => {
    if (readOnly === 1 || type === ActionType.Details) {
      return (
        <ReferSetValueContent
          readOnly={readOnly}
          referenceSet={referenceSet}
          isLoading={isReferenceValueLoading}
          data={paginationData}
          onPageChange={onPageChange}
          refresh={refresh}
          pagination={pagination}
          isShowActionColumn={readOnly !== 1}
        />
      );
    }
    return null;
  };
  const fetchReferenceSetDetail = async (id) => {
    setIsLoading(true);
    try {
      const res = await referenceSetServices.fetchById(id);
      const { isSuccess, data } = getData(res);
      if (isSuccess) {
        const tmpData = data;
        const result = {
          ...tmpData,
          type: tmpData.type ?? "ipv4-addr",
          value: tmpData.value.map((item) => item.value),
          interval: tmpData.interval,
          interval_unit: tmpData.interval_unit,
        };
        setNewReferenceSet(result);
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    } finally {
      setIsLoading(false);
    }
  };
  const {
    isLoading: isReferenceValueLoading,
    listData,
    paginationData,
    onPageChange,
    refresh,
    pagination,
  } = useReferenceSetValue(id, openDialog, 20);

  React.useEffect(() => {
    if (!isReferenceValueLoading && listData.length > 0 && referenceSetValue.length === 0) {
      setReferenceSetValue(listData.map((item) => item.value));
    }
    if (openDialog && id) {
      fetchReferenceSetDetail(id);
    } else {
      setNewReferenceSet(DEFAULT_REFERENCE_SET);
      setReferenceSetValue([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReferenceValueLoading, listData, referenceSet, openDialog, id]);

  const handleClose = () => {
    onCancel();
    clearError();
    setValueInput("");
    setNewReferenceSet(DEFAULT_REFERENCE_SET);
    setReferenceSetValue([]);
  };

  const validForm = (formatNewReferenceSet) => {
    let nextValidation = { name: "", value: "" };
    if (!formatNewReferenceSet.name) {
      nextValidation = { ...nextValidation, name: "Name is required." };
    }

    if (formatNewReferenceSet.name.length > 255) {
      nextValidation = { ...nextValidation, name: "The length of the name must be less than or equal to 255 characters." };
    }

    if (!formatNewReferenceSet.value || formatNewReferenceSet.value.length === 0) {
      nextValidation = { ...nextValidation, value: "Value is required." };
    }
    setValidation(nextValidation);
    if (nextValidation.name || nextValidation.value) {
      return false;
    }
    return true;
  };
  const handleConfirm = () => {
    const requestValue = referenceSetValue.map((value) => {
      const existingValue = listData.find((f) => f.value === value);
      if (existingValue) return existingValue;
      return {
        type: newReferenceSet.type,
        id_str: `${newReferenceSet.type}--${generateRandomString(32)}`,
        value: value.trim(),
      };
    });
    const formatReferenceSet = {
      ...newReferenceSet,
      name: newReferenceSet.name.trim(),
      value: requestValue,
    };
    if (!validForm(formatReferenceSet)) return;
    switch (type) {
      case ActionType.Create:
        addReferenceSet(formatReferenceSet);
        break;
      case ActionType.Edit:
        editReferenceSet(formatReferenceSet);
        break;
      default:
        break;
    }
  };
  const addReferenceSet = async (values) => {
    try {
      const res = await referenceSetServices.create(values);
      const { isSuccess, errorMessage } = getData(res);
      if (isSuccess) {
        onOk();
        handleClose();
        dispatch(Message.Success.Create(title));
        AuditService.addACreationAudit({
          objectName: values.name,
          objectType: "Reference Set (TI)",
        });
      } else {
        dispatch(Message.Error.Show(errorMessage));
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  const editReferenceSet = async (values) => {
    try {
      const res = await referenceSetServices.update(values);
      const { isSuccess } = getData(res);
      if (isSuccess) {
        onOk();
        handleClose();
        dispatch(Message.Success.Edit(title));
        AuditService.addAModificationAudit({
          objectId: values.id,
          objectName: values.name,
          objectType: "Reference Set (TI)",
        });
      }
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  };
  const selectedType = React.useMemo(() => {
    const foundItem = TYPE.find((item) => item.label === newReferenceSet.type);
    return foundItem;
  }, [newReferenceSet.type]);
  const onchangeType = (event) => {
    setNewReferenceSet({
      ...newReferenceSet,
      type: event.label,
    });
    setReferenceSetValue([]);
    setValueInput("");
    setValidation({ name: "", value: "" });
  };
  const clearError = () => {
    setValidation({ name: "", value: "" });
  };

  const onRetentionTimeValueChange = (value) => {
    setNewReferenceSet((referenceSet) => ({
      ...referenceSet,
      interval: value,
    }));
  };
  const handleChangeNumber = (value) => {
    // Remove all non-numeric characters (including hyphens)
    const filteredValue = String(value).replace(/\D/g, "");

    // Ensure the value is positive
    const parsedValue = Math.max(parseInt(filteredValue, 10), 1);

    // Call the callback with the parsed value
    onRetentionTimeValueChange(parsedValue);
  };
  const handleKeyDown = (event) => {
    const regex = /\D/g;
    const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "c", "v", "a", "C", "V", "A", "Home", "End", "Insert"];
    if (!regex.test(event.key) || allowedKeys.includes(event.key)) {
      return;
    }
    event.preventDefault();
  };
  const blurChangeData = (event) => {
    const { value } = event.target;
    const regex = /\D/g;
    const filteredValue = value.replace(regex, "");
    if (!filteredValue || parseInt(filteredValue, 10) <= 0) {
      onRetentionTimeValueChange(1);
    } else {
      const tmp = parseInt(filteredValue, 10);
      onRetentionTimeValueChange(tmp);
    }
  };
  const onRetentionTimeUnitChange = (unit) => {
    setNewReferenceSet((referenceSet) => ({
      ...referenceSet,
      interval_unit: unit,
    }));
  };
  return (
    <ActionDialog
      type={type}
      open={openDialog}
      title="Reference Set (TI)"
      handleCancel={handleClose}
      textCancel="Cancel"
      size={type != ActionType.Details ? "" : "xl"}
      handleConfirm={type != ActionType.Details ? handleConfirm : ""}
    >
      <Row>
        <Col xl={12} className="mb-3">
          <InputEL
            value={newReferenceSet.name}
            label="Name"
            change={(event) => onChange("name", event.target.value)}
            disabled={type === ActionType.Details}
            helperText={validation.name}
            error={validation.name}
            placeholder="Enter name..."
          />
        </Col>
        <Col xl={12} className="mb-3">
          <SingleSelect title="Type" listOptions={TYPE} onSelect={onchangeType} selected={selectedType} disabled={type === ActionType.Details} />
        </Col>
        <Col xl={12} className="mb-3">
          <ButtonDropdown
            title="Retention Time"
            value={newReferenceSet.interval}
            unitList={UNIT_TIME}
            defaultUnit={newReferenceSet.interval_unit} // Set default unit to the first option
            onInputChange={handleChangeNumber}
            onDropdownSelect={onRetentionTimeUnitChange}
            onBlur={blurChangeData}
            onKeyDown={handleKeyDown}
            disabled={type === ActionType.Details}
            min={1}
          />
        </Col>
        {type !== ActionType.Details && (
          <Col xl={12} className="mb-3">
            <InputEL
              label="Value"
              value={valueInput}
              change={(event) => setValueInput(event.target.value)}
              disabled={type === ActionType.Details}
              helperText={validation.value}
              error={validation.name}
              placeholder="Enter value..."
              onKeyDown={handleEnter}
            />
          </Col>
        )}
        <Col xl={12} className="mb-3">
          {renderValueFieldLabel()}
          <div>
            {renderValueChips()}
            {renderValueTable()}
          </div>
        </Col>
      </Row>
    </ActionDialog>
  );
}
