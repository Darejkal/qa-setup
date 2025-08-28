import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
// import DialogCustom from "components/Dialog/Dialog";
import InputEL from "components/input/Text";
import SelectionAutoComplete from "components/input/SelectionAutoComplete";
import { setLogSourceType, setOpenDialogByType } from "../../stores/action";
import { EXPRESSION_TYPE_NAME_VALUE_PAIR, FIELD_TYPE_TEXT } from "../../constant";
import DialogCustom from "components/Dialog/basicDialog";
import { fieldsForParsingRuleSelector } from "stores/selectors/field.selector";

export default function DialogComponent() {
  const dispatch = useDispatch();
  const listField = useSelector(fieldsForParsingRuleSelector);
  const { dialog, logSourceType } = useSelector((state) => state.parserEditor);
  const { properties } = useSelector((state) => state.parserEditor.logSourceType);

  const [helperTextName, setHelperTextName] = React.useState("");
  const [helperTextField, setHelperTextField] = React.useState("");

  const handleCloseDialog = () => {
    setHelperTextName("");
    setHelperTextField("");
    dispatch(setOpenDialogByType(false, ""));
    setNameProperty("");
    setField(null);
  };

  const [nameProperty, setNameProperty] = React.useState("");
  const onchangeNameProperty = (name) => {
    if (name.trim()) {
      setHelperTextName("");
    } else setHelperTextName("Name is Required");
    setNameProperty(name);
    setCreateProperty({ ...createProperty, name: name.trim() });
  };

  const [field, setField] = React.useState(null);

  // create local
  const [createProperty, setCreateProperty] = React.useState({
    name: nameProperty,
    description: "",
    field_type: FIELD_TYPE_TEXT,
    datetime_format_pattern: "yyyy-MM-dd HH:mm:ss",
    field_name: "",
    delimiter: "=",
    expression: "filed",
    value_delimiter: "",
    expression_type: EXPRESSION_TYPE_NAME_VALUE_PAIR,
    is_default: false,
  });

  const handleCreate = () => {
    if (validateBeforeSave()) return;
    const createPropertyData = JSON.parse(JSON.stringify(properties));
    createPropertyData.push(createProperty);
    dispatch(setLogSourceType({ ...logSourceType, properties: createPropertyData }));
    handleCloseDialog();
  };

  const validateBeforeSave = () => {
    let isError = false;
    if (!nameProperty) {
      setHelperTextName("Name is required");
      isError = true;
    } else {
      setHelperTextName("");
    }

    if (nameProperty) {
      const createPropertyData = JSON.parse(JSON.stringify(properties));
      const index = createPropertyData.findIndex((item) => item.name === createProperty.name);
      if (index !== -1) {
        setHelperTextName("Name Already Exists");
        isError = true;
      } else {
        setHelperTextName("");
      }
    }

    if (!field) {
      setHelperTextField("Field must be selected");
      isError = true;
    } else {
      setHelperTextField("");
    }
    return isError;
  };

  const handFieldChange = (e) => {
    if (e.value) {
      setHelperTextField("");
    } else setHelperTextField("Field is Required");
    setField(e.label);
    setCreateProperty({
      ...createProperty,
      field_type: e.type,
      field_name: e.value,
    });
  };

  return (
    <DialogCustom open={dialog.isShow} handleCancel={handleCloseDialog} handleConfirm={handleCreate} title="Create Property" confirmText="Create">
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <InputEL
          value={nameProperty}
          label="Name Property"
          change={(e) => onchangeNameProperty(e.target.value)}
          placeholder="Please enter the property name..."
          widthLabel={100}
          error={!!helperTextName}
          helperText={helperTextName}
        />
        <SelectionAutoComplete
          onChange={handFieldChange}
          value={field}
          widthLabel={100}
          label="Select Field"
          options={listField}
          helperText={helperTextField}
        />
      </div>
    </DialogCustom>
  );
}
